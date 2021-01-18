class Api::V2::ChargesController < ActionController::API
  include ::ChargesHelper
  before_action :authenticate_user!
  impersonates :user

  def index
    if current_user.qb_customer_id.present?
      url = get_qb_payments_url("/quickbooks/v4/customers/#{current_user.qb_customer_id}/cards")
      result = send_request(url, 'get')
      render json: {cards: result[:result], success: (result[:code] == 200) ? true : false, message: result[:message]}, status: result[:code]
    else
      render json: {cards: [], success: true}, status: 422
    end
  end

  def by_user
    user = User.find_by(id: params[:id])
    if user.qb_customer_id.present?
      url = get_qb_payments_url("/quickbooks/v4/customers/#{user.qb_customer_id}/cards")
      cards = send_request(url, 'get')
      cards = (cards[:result].blank?) ? [] : cards[:result]
      url = get_qb_payments_url("/quickbooks/v4/customers/#{user.qb_customer_id}/bank-accounts")
      banks = send_request(url, 'get')
      banks = (banks[:result].blank?) ? [] : banks[:result]
      # updated_coupone = customer.subscriptions.data[0].try(:discount).try(:coupon).try(:id)
      # user.update(coupon_code: updated_coupone)
      render json: {sources: [banks, cards].flatten, success: true }, status: 200
    else
      render json: {sources: [], success: false }, status: 422
    end
  end

  def create_customer
    params = {
      "DisplayName" => user.email
    }
    url = get_qb_online_url("/v3/company/4620816365158279130/customer?minorversion=55")
    result = send_request(url, 'post', params)
    user.update_columns(qb_customer_id: result[:result]["Customer"]["Id"]) if result[:result].present?
    render json: {customer: result[:result], success: (result[:code] == 200) ? true : false, message: result[:message]}, status: result[:code]
  end

  def update_customer
    begin
      customer = Stripe::Customer.retrieve(email: current_user.email)
      card = customer.sources.create(source: params[:token])
      render json: {
        success: true
      }
    rescue => e
      render json: {
        success: false,
        error: e.to_s
      }
    end
  end

  def add_card
    ((render json: {message: "Missing Parameter!", success: true}, status: 422);return) if params[:charge][:token].blank?
    add_customer(current_user) if current_user.qb_customer_id.blank?
    url = get_qb_payments_url("/quickbooks/v4/customers/#{current_user.qb_customer_id}/cards/createFromToken")
    result = send_request(url, 'post', {value: params[:charge][:token]})
    current_user.update(default_qb_source_id: result[:result]["id"], default_qb_source_type: 'card') if result[:result].present?
    render json: {card: result[:result], success: (result[:code] == 200) ? true : false, message: result[:message]}, status: result[:code]
  end

  def add_bank
    ((render json: {message: "Missing Parameter!", success: true}, status: 422);return) if params[:charge][:token].blank?
    add_customer(current_user) if current_user.qb_customer_id.blank?
    url = get_qb_payments_url("/quickbooks/v4/customers/#{current_user.qb_customer_id}/bank-accounts/createFromToken")
    result = send_request(url, 'post', {value: params[:charge][:token]})
    current_user.update(default_qb_source_id: result[:result]["id"], default_qb_source_type: 'bank_account') if result[:result].present?
    render json: {card: result[:result], success: (result[:code] == 200) ? true : false, message: result[:message]}, status: result[:code]
  end

  def delete_card
    if current_user.default_qb_customer_id.present?
      url = get_qb_payments_url("/quickbooks/v4/customers/#{current_user.qb_customer_id}/cards/#{current_user.default_qb_source_id}")
      result = send_request(url, 'delete')
      render json: {card: result[:result], success: (result[:code] == 200) ? true : false, message: result[:message]}, status: result[:code]
    else
      render json: {error: 'User does not exist on QuickBooks!', success: false}, status: 422
    end
  end

  def create_charge
    begin
      user = User.find_by(id: params[:id])
      if user.qb_customer_id.blank?
        render json: {
          success: false,
          message: 'User has not added the valid payment details!'
        }
        UserMailer.send_invalid_card_notification(user).deliver_now
        return
      end

      invoice_model = params[:invoice_type].constantize
      invoice_object = invoice_model.find_by(id: params[:invoice_id])
      if invoice_object.user != user
        response = {
          success: false,
          message: "User you are trying to charge does not belong to this invoice!",
          invoice: invoice_object
        }
        render json: response
        return
      end

      if invoice_object.try(:archived)
        response = {
          success: false,
          message: "Cannot charge archived invoices!",
          invoice: invoice_object
        }
        render json: response, status: 422
        return
      end

      if (!invoice_object.approved?)
        response = {
          success: false,
          message: "Please approve the invoice first!",
          invoice: invoice_object
        }
        render json: response
        return
      end

      if invoice_object.paid?
        response = {
          success: false,
          message: "Invoice has already been paid!",
          invoice: invoice_object
        }
        render json: response
        return
      end

      if invoice_object.payment_requested_at.present?
        response = {
          success: false,
          message: "Invoice has already been requested! It may take upto 5 business days for payment to confirm!",
          invoice: invoice_object
        }
        render json: response
        return
      end

      if invoice_object.chargeable_total.present? && (invoice_object.grand_total != invoice_object.chargeable_total.to_f.round(2))
        UserMailer.notify_total_mismatch(invoice_object, invoice_object.chargeable_total.to_f).deliver_now
      end

      params = {
        amount: invoice_object.total,
        currency: "USD",
        context: {
          mobile: "false",
          isEcommerce: "true"
        },
        description: "#{invoice_model} Payment #{invoice_object.id} #{invoice_object.name}",
        cardOnFile: user.default_qb_source_id
      }
      url = get_qb_payments_url("/quickbooks/v4/payments/charges")
      charge = send_request(url, 'post', params)

      # if charge.status == "pending"
      #   invoice_object.update(payment_requested_at: Time.current, qb_charge_id: charge[:result]["id"],
      #                  default_source_bank: user.default_qb_source_type == "bank_account")
      # else
        # invoice_object.set_charge(charge[:result]["id"])
      # end
      invoice_object.set_charge(charge[:result]["id"])
      if charge[:result]["status"] == "CAPTURED"
        render json: {charge: charge[:result], success: (charge[:code] == 200) ? true : false, message: charge[:message]}, status: charge[:code]
      else
        render json: {charge: charge[:result], success: false, message: "Charge process completed, but with this status #{charge[:result]["status"]}"}, status: charge[:code]
      end
    rescue => e
      render json: {success: false, message: e.to_s}, status: 422
      invoice_object.update(declined: true)
      UserMailer.send_invalid_card_notification(user).deliver_now
    end
  end

  def update_default_card
    begin
      default_qb_customer_id = current_user.qb_customer_id

      if default_qb_customer_id.present?
        customer = Stripe::Customer.update(default_qb_customer_id, { default_source: params[:card_id] })
        render json: {
          customer: customer,
          success: true
        }
      else
        render json: {
          error: 'User not exist on Stripe !',
          success: false
        }
      end
    rescue => e
      response = {
        success: false,
        error: e.to_s
      }
    end

  end

  def verify_bank_account
    begin
      bank_account = BankAccountManagementService.new(current_user).generate_bank_account_by_token(params[:bank_account_token])
      if bank_account
        bank_account.verify({amounts: [32, 45]})
        response = {success: true, account: bank_account}
      else
        response = {success: false, message: "Account cannot be created!"}
      end
    rescue => e
      response = {success: false, message: e.message}
    end
    render json: response
  end

  def all_plans
    plans = SubscriptionPlansManagementService.plans_with_products
    render json: {
      success: true,
      plans: plans
    }, status: 200
  end

  def subscribe_to_plan
    plan = SubscriptionPlansManagementService.plans_with_products.select{|plan_hash| plan_hash[:plan_id] == params[:plan_id]}.first
    if plan.blank?
      render json: {
        success: false,
        message: "Please choose valid payment plan!"
      }, status: 422
      return
    end

    unless current_user.stripe_subscription_id.present?
      response = SubscriptionPlansManagementService.new(current_user, plan[:product].name, plan[:amount]).generate_subscription
    end

    # Comment For the time being
    # if current_user.stripe_subscription_id.present?
    #   response = SubscriptionPlansManagementService.new(current_user).update_subscription(plan[:plan_id])
    # else
    #   response = SubscriptionPlansManagementService.new(current_user, plan[:product].name, plan[:amount]).generate_subscription
    # end

    if response[:success] || response[:status] == 200
      render json: {
        success: true,
        message: "Plan switched successfully!"
      }, status: 200
    else
      render json: {
        success: false,
        message:  response[:message]
      }, status: 422
    end
  end
end
