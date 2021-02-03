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
      render json: {
        sources: [banks, cards].flatten,
        default_card: user.default_qb_source_id,
        success: true
      }, status: 200
    else
      render json: {sources: [], success: false, message: "Please add payment details (card or bank)!"}, status: 422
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
    ((render json: {message: "Customer not created successfully!", success: true}, status: 422);return) if current_user.qb_customer_id.blank?
    url = get_qb_payments_url("/quickbooks/v4/customers/#{current_user.qb_customer_id}/cards/createFromToken")
    result = send_request(url, 'post', {value: params[:charge][:token]})
    current_user.update_columns(default_qb_source_id: result[:result]["id"], default_qb_source_type: 'card') if result[:result].present?
    render json: {card: result[:result], success: (result[:code] == 200) ? true : false, message: result[:message]}, status: result[:code]
  end

  def add_bank
    ((render json: {message: "Missing Parameter!", success: true}, status: 422);return) if params[:charge][:token].blank?
    add_customer(current_user) if current_user.qb_customer_id.blank?
    ((render json: {message: "Customer not created successfully!", success: true}, status: 422);return) if current_user.qb_customer_id.blank?
    url = get_qb_payments_url("/quickbooks/v4/customers/#{current_user.qb_customer_id}/bank-accounts/createFromToken")
    result = send_request(url, 'post', {value: params[:charge][:token]})
    current_user.update_columns(default_qb_source_id: result[:result]["id"], default_qb_source_type: 'bank_account') if result[:result].present?
    render json: {card: result[:result], success: (result[:code] == 200) ? true : false, message: result[:message]}, status: result[:code]
  end

  def delete_card
    if current_user.qb_customer_id.present?
      if params[:source_type] == "bank_account"
        url = get_qb_payments_url("/quickbooks/v4/customers/#{current_user.qb_customer_id}/bank-accounts/#{params[:source_id]}")
      else
        url = get_qb_payments_url("/quickbooks/v4/customers/#{current_user.qb_customer_id}/cards/#{params[:source_id]}")
      end
      result = send_request(url, 'delete')
      render json: {card: result[:result], success: (result[:code] == 200) ? true : false, message: result[:message]}, status: result[:code]
    else
      render json: {error: 'User does not exist on QuickBooks!', success: false}, status: 422
    end
  end

  def create_charge

    user = User.find_by(id: params[:id])

    if user.qb_customer_id.blank?
      UserMailer.send_invalid_card_notification(user).deliver_now
      render json: {success: false, message: 'User has not added the valid payment details!'}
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
    begin
      if user.default_qb_source_type == "card"
        payloads = {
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
        charge = send_request(url, 'post', payloads)
        invoice_object.set_charge(charge[:result]["id"]) if charge[:result]["status"] == "CAPTURED"
        render json: {charge: charge[:result], success: (charge[:code] == 200) ? true : false, message: charge[:message] + charge[:result]["status"]}, status: charge[:code]
        return
      else
        payloads = {
          description: "#{invoice_model} Payment #{invoice_object.id} #{invoice_object.name}",
          paymentMode: "WEB",
          amount: invoice_object.total,
          bankAccountOnFile: user.default_qb_source_id
        }
        url = get_qb_payments_url("/quickbooks/v4/payments/echecks")
        charge = send_request(url, 'post', payloads)
        if (charge[:result]["status"] == "PENDING") && (charge[:code] == 200)
          invoice_object.update(payment_requested_at: Time.current, qb_charge_id: charge[:result]["id"], default_source_bank: user.default_qb_source_type == "bank_account", source_last_four: charge[:result]["number"]&.split("x").last)
          invoice_object.set_charge(charge[:result]["id"])
        end
        render json: {charge: charge[:result], success: (charge[:code] == 200) ? true : false, message: charge[:message]}, status: charge[:code]
        return
      end
    rescue => e
      invoice_object.update(declined: true)
      UserMailer.send_invalid_card_notification(user).deliver_now
      render json: {success: false, message: e.to_s}, status: 422
      return
    end
  end

  def update_default_card
    ((render json: {success: false, message: 'Please add you Quickbook user details!'}, status: 422);return) if current_user.qb_customer_id.blank?
    current_user.update_columns(default_qb_source_id: params[:source_id], default_qb_source_type: params[:source_type])
    render json: {success: true, message: "Updated Succesfully!"}, status: 200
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
    plan = QbPlan.find_by_id(params[:plan_id])
    ((render json: {success: false, message: "Please choose valid payment plan!"}, status: 422);return) if plan.blank?
    subscription = current_user.qb_subscription
    ((render json: {success: false, message: "You are already on same plan!"}, status: 422);return) if subscription && (plan.id == subscription.qb_plan_id)
    ((render json: {success: false, message: "Please add source!"}, status: 422);return) if current_user.qb_customer_id.blank? || current_user.default_qb_source_id.blank?
    if subscription
      if subscription.plan_upgraded(plan)
        credit = calculacte_bill(subscription)
        charge_amount = plan.amount - credit
        result = ChargeSubscription.new.charge_from_qb(charge_amount, current_user, subscription)
        subscription.update(qb_plan_id: plan.id, status: "active") if (result[:code] == 200)
        render json: {charge: result[:result], success: (result[:code] == 200) ? true : false, message: result[:message]}, status: result[:code]
      else
        subscription = current_user.qb_subscriptions.where(user_id: current_user.id, status: "stand_by").first_or_create
        subscription.update(qb_plan_id: plan.id)
        render json: {success: true, message: "New subscription is attached will be enabled auto after your current subscription finish, as you were charged for 30 days!"}, status: 200
      end
    else
      cancelled_subscription = current_user.cancelled_qb_subscription
      charge_amount = plan.amount
      if cancelled_subscription && (plan.id == cancelled_subscription.qb_plan_id)
        cancelled_subscription.update_columns(status: "active")
        ((render json: {success: true, message: "Subscribed successfully!"}, status: 200);return)
      elsif cancelled_subscription
        if cancelled_subscription.plan_upgraded(plan)
          credit = calculacte_bill(cancelled_subscription)
          charge_amount = plan.amount - credit
        else
          subscription = current_user.qb_subscriptions.where(user_id: current_user.id, status: "stand_by").first_or_create
          subscription.update(qb_plan_id: plan.id)
          render json: {success: true, message: "New subscription is attached will be enabled auto after your current subscription finish, as you were charged for 30 days!"}, status: 200
          return
        end
        cancelled_subscription.destroy
      end
      subscription = current_user.qb_subscriptions.where(user_id: current_user.id, status: "active").first_or_create
      subscription.update(qb_plan_id: plan.id)
      if current_user.trial_start_at.blank?
        trial_start_at_on_stripe = check_for_trial_on_stripe
        trial_start_at = (trial_start_at_on_stripe.present?) ? Time.at(trial_start_at_on_stripe) : DateTime.now
        current_user.update_columns(trial_start_at: trial_start_at, trial_subscription_id: subscription.id)
        render json: {success: true, message: "Subscribed successfully!"}, status: 200
      else
        result = ChargeSubscription.new.charge_from_qb(charge_amount, current_user, subscription)
        render json: {charge: result[:result], success: (result[:code] == 200) ? true : false, message: result[:message]}, status: result[:code]
      end
    end
  end

  def check_for_trial_on_stripe
    begin
      Stripe::Subscription.retrieve(current_user.stripe_subscription_id).trial_start
    rescue
      nil
    end
  end

end
