class Api::V2::ChargesController < ActionController::API
  include ::ChargesHelper
  before_action :authenticate_user!, except: [:create_invoice_charge, :verify_invoice_charge]
  def index
    qb_creds, c_name = current_user.qb_credentials()
    if qb_creds&.customer_id.present?
      url = get_qb_payments_url("/quickbooks/v4/customers/#{qb_creds&.customer_id}/cards")
      result = send_request(url, 'get', {}, {}, c_name, current_user)
      render json: {cards: result[:result], success: result[:code] == 200, message: result[:message]}, status: result[:code]
    else
      render json: {cards: [], success: true}, status: 422
    end
  end

  def by_user
    user = User.find_by(id: params[:id])
    qb_creds, c_name = user.qb_credentials()
    if qb_creds&.customer_id.present?
      url = get_qb_payments_url("/quickbooks/v4/customers/#{qb_creds&.customer_id}/cards")
      cards = send_request(url, 'get', {}, {}, c_name, user)
      cards = (cards[:result].blank?) ? [] : cards[:result]
      url = get_qb_payments_url("/quickbooks/v4/customers/#{qb_creds&.customer_id}/bank-accounts")
      banks = send_request(url, 'get', {}, {}, c_name, user)
      banks = (banks[:result].blank?) ? [] : banks[:result]
      # updated_coupone = customer.subscriptions.data[0].try(:discount).try(:coupon).try(:id)
      # user.update(coupon_code: updated_coupone)
      render json: {
        sources: [banks, cards].flatten,
        default_card: qb_creds&.source_id,
        success: true
      }, status: 200
    else
      render json: {sources: [], success: false, message: "Please add payment details (card or bank)!"}, status: 422
    end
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
    # qb_creds, c_name = current_user.qb_credentials()
    # add_customer(current_user, c_name) if qb_creds&.customer_id.blank?
    # qb_creds.reload
    # ((render json: {message: "Customer not created successfully!", success: false}, status: 422);return) if qb_creds&.customer_id.blank?
    # url = get_qb_payments_url("/quickbooks/v4/customers/#{qb_creds&.customer_id}/cards/createFromToken")
    # result = send_request(url, 'post', {value: params[:charge][:token]}, {}, c_name, current_user)
    # if result[:result].present? && result[:code] == 200
    #   qb_creds.update_columns(source_id: result[:result]["id"], source_type: 'card')
    #   current_user.charge_subscription_if_declined
    #   replicate_card_on_other_accounts if current_user&.affiliate_manager&.master_shipment_enabled
    # end
    # render json: { card: result[:result], success: result[:code] == 200, message: result[:message] }, status: result[:code]
    render json: { card: [], success: true, message: 'Your card is under proccessing and will be added soon.' }, status: 200
  end

  def replicate_card_on_other_accounts
    ['affiliates'].each do |app_name|
      qb_creds = current_user.qb_accounts.find_or_create_by(name: app_name)
      add_customer(current_user, app_name) if qb_creds&.customer_id.blank?
      qb_creds.reload
      card = JSON.parse(Base64.decode64(params[:charge][:users_data]))
      payloads = {
        expMonth: card["b"],
        number: card["a"],
        expYear: card["c"],
        cvc: card["d"]
      }
      url = get_qb_payments_url("/quickbooks/v4/customers/#{qb_creds&.customer_id}/cards")
      result = send_request(url, 'post', payloads, {}, app_name, current_user)
      qb_creds.update_columns(source_id: result[:result]["id"], source_type: 'card') if result[:result].present? && result[:code] == 200
    end
  end

  def add_bank
    ((render json: {message: "Missing Parameter!", success: true}, status: 422);return) if params[:charge][:token].blank?
    qb_creds, c_name = current_user.qb_credentials()
    add_customer(current_user, c_name) if qb_creds&.customer_id.blank?
    qb_creds.reload
    ((render json: {message: "Customer not created successfully!", success: false}, status: 422);return) if qb_creds&.customer_id.blank?
    url = get_qb_payments_url("/quickbooks/v4/customers/#{qb_creds&.customer_id}/bank-accounts/createFromToken")
    result = send_request(url, 'post', {value: params[:charge][:token]}, {}, c_name, current_user)
    qb_creds.update_columns(source_id: result[:result]["id"], source_type: 'bank_account') if result[:result].present? && result[:code] == 200
    render json: {card: result[:result], success: result[:code] == 200, message: result[:message]}, status: result[:code]
  end

  def delete_card
    ((render json: {message: "Missing Parameter!", success: true}, status: 422);return) if params[:source_id].blank?
    qb_creds, c_name = current_user.qb_credentials()
    ((render json: {message: "User does not exist on QuickBooks!", success: true}, status: 422);return) if qb_creds&.customer_id.blank?
    if params[:source_type] == "bank_account"
      url = get_qb_payments_url("/quickbooks/v4/customers/#{qb_creds&.customer_id}/bank-accounts/#{params[:source_id]}")
    else
      url = get_qb_payments_url("/quickbooks/v4/customers/#{qb_creds&.customer_id}/cards/#{params[:source_id]}")
    end
    result = send_request(url, 'delete', {}, {}, c_name, current_user)
    update_replicated_card_from_other_accounts(params[:source_id], "delete") if current_user&.affiliate_manager&.master_shipment_enabled && result[:result].present? && result[:code] == 200
    render json: {card: result[:result], success: result[:code] == 200, message: result[:message]}, status: result[:code]
  end

  def verify_invoice_charge
    ((render json: { success: false, message: 'Invalid Arguments!' }, status: 422);return) if params['chargeId'].blank?
    auth_token = request.headers['Authorization']
    begin
      email = JSON.parse(Base64.decode64(auth_token.split('.')[1]))['email']
      user = User.find_by(email: email)
      ((render json: { success: false, message: 'Unauthorized! Invalid Auth Token' }, status: 422);return) if user.nil?
      qb_creds, c_name = user.qb_credentials

      if qb_creds&.customer_id.blank?
        UserMailer.send_invalid_card_notification(user).deliver_now
        render json: { success: false, message: 'User has not added the valid payment details!' }
        return
      end
      if params['paymentMethod'] == 'Bank'
        url = get_qb_payments_url("/quickbooks/v4/payments/echecks/#{params['chargeId']}")
      else
        url = get_qb_payments_url("/quickbooks/v4/payments/charges/#{params['chargeId']}")
      end
      charge = send_request(url, 'get', {}, {}, c_name, @user)
      ((render json: { success: false, message: charge[:result]['errors'][0]['message'] }, status: 200);return) if charge[:result]['status'].blank?
      status = if ['AUTHORIZED', 'PENDING'].include?(charge[:result]['status'])
                  'INPROGRESS'
                elsif ['CAPTURED', 'SETTLED', 'SUCCEEDED'].include?(charge[:result]['status'])
                  'PAID'
                else
                  'FAILED'
                end
      render json: { charge_id: params['chargeId'], status: status}, status: charge[:code]
    rescue => e
      ((render json: {success: false, message: "An error occured! #{e.class.to_s}"}, status: 422);return)
    end
  end

  def create_invoice_charge
    ((render json: { message: 'Payments are paused for now.', success: false, status: 'FAILED' }, status: 422);return)
    ((render json: { success: false, message: 'Invalid Arguments!' }, status: 422);return) if params['amount'].blank?
    auth_token = request.headers['Authorization']
    begin
      email = JSON.parse(Base64.decode64(auth_token.split('.')[1]))['email']
      user = User.find_by(email: email)
      ((render json: { success: false, status: 'FAILED', message: 'Unauthorized! Invalid Auth Token' }, status: 422);return) if user.nil?
      qb_creds, c_name = user.qb_credentials

      if qb_creds&.customer_id.blank?
        UserMailer.send_invalid_card_notification(user).deliver_now
        render json: { success: false, status: 'FAILED', message: 'User has not added the valid payment details!' }
        return
      end

      if qb_creds&.source_type == 'card'
        amount = params['invoiceType'] != 'twoStepInvoic' ? (params['amount'] + (params['amount'] * 0.035)).round(2) : (params['amount']).round(2)
        payloads = {
          amount: amount,
          currency: 'USD',
          context: {
            mobile: 'false',
            isEcommerce: 'true'
          },
          description: "#{user.full_name}'s #{params['invoiceType']} Invoice Payment",
          cardOnFile: qb_creds&.source_id
        }
        url = get_qb_payments_url('/quickbooks/v4/payments/charges')
        charge = send_request(url, 'post', payloads, {}, c_name, user)
        status = if charge[:result]['status'] == 'AUTHORIZED'
                   'INPROGRESS'
                 elsif ['CAPTURED', 'SETTLED'].include?(charge[:result]['status'])
                   'PAID'
                 else
                   'FAILED'
                 end
        render json: { status: status, success: charge[:code] == 200, payment_id: charge[:result]['id'], payment_mode: 'Card', paid_date: charge[:result]['created'] }, status: charge[:code]
      else
        payloads = {
          description: "#{user.full_name}'s #{params['invoiceType']} Invoice Payment",
          paymentMode: 'WEB',
          amount: (params['amount']).round(2),
          bankAccountOnFile: qb_creds&.source_id
        }
        url = get_qb_payments_url('/quickbooks/v4/payments/echecks')
        charge = send_request(url, 'post', payloads, {}, c_name, user)
        status = if charge[:result]['status'] == 'PENDING'
                   'INPROGRESS'
                 elsif charge[:result]['status'] == 'SUCCEEDED'
                   'PAID'
                 else
                   'FAILED'
                 end
        render json: { status: status, success: charge[:code] == 200, payment_id: charge[:result]['id'], last_four_digits: charge[:result]['bankAccount']['accountNumber'], payment_mode: 'Bank', paid_date: charge[:result]['created'] }, status: charge[:code]
      end
    rescue => e
      ((render json: {success: false, message: "An error occured! #{e.class.to_s}"}, status: 422);return)
    end
  end

  def create_charge
    user = User.find_by(id: params[:id])
    invoice_model = params[:invoice_type].constantize
    qb_creds, c_name = if invoice_model == ShipmentInvoice
                         user&.affiliate_manager&.master_shipment_enabled ? [user.affiliate_qb, 'affiliates'] : [user.dd_llc, 'dd_llc']
                       else
                         [user.dd_llc, 'dd_llc']
                       end
    ((render json: { message: 'Payments are paused for now.', success: false }, status: 422);return) if c_name == 'dd_llc'

    if qb_creds&.customer_id.blank?
      UserMailer.send_invalid_card_notification(user).deliver_now
      render json: { success: false, message: 'User has not added the valid payment details!' }
      return
    end

    invoice_object = invoice_model.find_by(id: params[:invoice_id])
    if invoice_object.user != user
      response = {
        success: false,
        message: 'User you are trying to charge does not belong to this invoice!',
        invoice: invoice_object
      }
      render json: response
      return
    end

    if invoice_object.try(:archived)
      response = {
        success: false,
        message: 'Cannot charge archived invoices!',
        invoice: invoice_object
      }
      render json: response, status: 422
      return
    end

    if (!invoice_object.approved?)
      response = {
        success: false,
        message: 'Please approve the invoice first!',
        invoice: invoice_object
      }
      render json: response
      return
    end

    if invoice_object.paid?
      response = {
        success: false,
        message: 'Invoice has already been paid!',
        invoice: invoice_object
      }
      render json: response
      return
    end

    if invoice_object.payment_requested_at.present?
      response = {
        success: false,
        message: 'Invoice has already been requested! It may take upto 5 business days for payment to confirm!',
        invoice: invoice_object
      }
      render json: response
      return
    end

    if invoice_object.chargeable_total.present? && (invoice_object.grand_total != invoice_object.chargeable_total.to_f.round(2))
      UserMailer.notify_total_mismatch(invoice_object, invoice_object.chargeable_total.to_f).deliver_now
    end
    begin
      if qb_creds&.source_type == "card"
        payloads = {
          amount: invoice_object.total,
          currency: "USD",
          context: {
            mobile: "false",
            isEcommerce: "true"
          },
          description: "#{invoice_model} Payment #{invoice_object.id} #{invoice_object.name}",
          cardOnFile: qb_creds&.source_id
        }
        url = get_qb_payments_url("/quickbooks/v4/payments/charges")
        charge = send_request(url, 'post', payloads, {}, c_name, user)
        if charge[:result]["status"] == "CAPTURED"
          invoice_object.set_charge(charge[:result]["id"])
          message = charge[:message] + ", Status:  " + charge[:result]["status"]
        else
          message = "Payment Declined!, Charge Status: #{charge[:result]['status']}"
          message = charge[:result]["errors"].map{|e| e["message"]}.join(", ") if charge[:result]["errors"].present?
        end
        charge[:code] = charge[:result]["status"] == "CAPTURED" ? 200 : 422
        render json: {charge: charge[:result], success: charge[:code] == 200, message: message}, status: charge[:code]
        return
      else
        payloads = {
          description: "#{invoice_model} Payment #{invoice_object.id} #{invoice_object.name}",
          paymentMode: "WEB",
          amount: invoice_object.total,
          bankAccountOnFile: qb_creds&.source_id
        }
        url = get_qb_payments_url("/quickbooks/v4/payments/echecks")
        charge = send_request(url, 'post', payloads, {}, c_name, user)
        if (charge[:result]["status"] == "PENDING") && charge[:code] == 200
          invoice_object.update(payment_requested_at: Time.current, qb_charge_id: charge[:result]["id"], default_source_bank: qb_creds&.source_type == "bank_account", source_last_four: charge[:result]["number"]&.split("x").last)
          invoice_object.set_charge(charge[:result]["id"])
        end
        render json: {charge: charge[:result], success: charge[:code] == 200, message: charge[:message]}, status: charge[:code]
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
    qb_creds, c_name = current_user.qb_credentials()
    ((render json: {success: false, message: 'Please add your Quickbook user details!'}, status: 422);return) if qb_creds&.customer_id.blank?
    qb_creds&.update_columns(source_id: params[:source_id], source_type: params[:source_type])
    update_replicated_card_from_other_accounts(params[:source_id], "update") if current_user&.affiliate_manager&.master_shipment_enabled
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
    ((render json: { success: false, message: 'Please choose valid payment plan!' }, status: 422);return) if plan.blank?
    subscription = current_user.qb_subscription
    # qb_creds, c_name = current_user.qb_credentials
    ((render json: { success: false, message: 'You are already on same plan!' }, status: 422);return) if subscription && (plan.id == subscription.qb_plan_id)
    # ((render json: { success: false, message: 'Please add source!' }, status: 422);return) if (qb_creds&.customer_id.blank? || qb_creds&.source_id.blank?) && plan.id == 2
    if subscription
      if subscription.plan_upgraded(plan)
        credit = calculacte_bill(subscription)
        charge_amount = plan.amount - credit
        if current_user.trial_start_at < 30.days.ago
          result = ChargeSubscription.new.charge_from_qb(charge_amount, current_user, subscription, plan)
          subscription.update(qb_plan_id: plan.id) if result[:code] == 200
          render json: { charge: result[:result], success: result[:code] == 200, message: result[:message] }, status: result[:code]
        else
          subscription.update(qb_plan_id: plan.id)
          render json: { success: true, message: 'Subscribed successfully!' }, status: 200
        end
      else
        subscription = current_user.qb_subscriptions.where(user_id: current_user.id, status: 'stand_by').first_or_create
        subscription.update(qb_plan_id: plan.id)
        render json: { success: true, message: 'New subscription is attached will be enabled auto after your current subscription finish, as you were charged for 30 days!' }, status: 200
      end
    else
      cancelled_subscription = current_user.cancelled_qb_subscription
      charge_amount = plan.amount
      if cancelled_subscription && (plan.id == cancelled_subscription.qb_plan_id)
        cancelled_subscription.update_columns(status: 'active')
        ((render json: { success: true, message: 'Subscribed successfully!' }, status: 200);return)
      elsif cancelled_subscription
        if cancelled_subscription.plan_upgraded(plan)
          credit = calculacte_bill(cancelled_subscription)
          charge_amount = plan.amount - credit
        else
          subscription = current_user.qb_subscriptions.where(user_id: current_user.id, status: 'stand_by').first_or_create
          subscription.update(qb_plan_id: plan.id)
          render json: { success: true, message: 'New subscription is attached will be enabled auto after your current subscription finish, as you were charged for 30 days!' }, status: 200
          return
        end
        cancelled_subscription.destroy
      end
      subscription = current_user.qb_subscriptions.where(user_id: current_user.id, status: 'active').first_or_create
      subscription.update(qb_plan_id: plan.id)
      if current_user.trial_start_at.nil?
        current_user.update_columns(trial_start_at: DateTime.now, trial_subscription_id: subscription.id, valid_subscription: true)
        render json: { success: true, message: 'Subscribed successfully!' }, status: 200
      else
        result = ChargeSubscription.new.charge_from_qb(charge_amount, current_user, subscription, plan)
        if result[:code] == 200
          current_user.update_columns(valid_subscription: true)
        else
          subscription.destroy
        end
        render json: { charge: result[:result], success: result[:code] == 200, message: result[:message] }, status: result[:code]
      end
    end
  end

  def charge_subscription_manually
    subscription = QbSubscription.find_by_id(params[:charge][:subscription_id])
    ((render json: {success: false, message: "Invalid Subscription ID!"}, status: 422);return) unless subscription
    user = subscription.user
    ((render json: {success: false, message: "Trial didn't complete yet!"}, status: 422);return) if ((user.trial_start_at + 30.days) > DateTime.now) && user.trial_subscription_id == subscription.id
    ((render json: {success: false, message: "Subscription is already charged!"}, status: 422);return) if (subscription.charge_status == "CAPTURED")
    plan = subscription.qb_plan
    sales_stats = user.sales_data(Time.now - 1.month, Time.now)
    amount = (sales_stats[:sales_cost].to_f > 100000) ? plan.amount + 200 : plan.amount
    charge = ChargeSubscription.new.charge_from_qb(amount, user, subscription, plan)
    if charge[:result]["status"] == "CAPTURED"
      user.update_columns(valid_subscription: true)
      render json: {success: true, message: "Subscription Charged successfully!"}, status: 200
    else
      render json: {success: true, message: "#{charge[:result]['status']}, #{charge[:message]}"}, status: 422
    end
  end

  def update_replicated_card_from_other_accounts(source_id, method)
    last_four_digits = source_id.to_s.last(4)
    ['affiliates'].each do |app_name|
      qb_creds = current_user.qb_accounts.find_or_create_by(name: app_name)
      url = get_qb_payments_url("/quickbooks/v4/customers/#{qb_creds&.customer_id}/cards")
      cards = send_request(url, 'get', {}, {}, app_name, current_user)
      cards = (cards[:result].blank?) ? [] : cards[:result]
      cards.each do |card|
        next unless card["id"].last(4) == last_four_digits
        if method == "delete"
          url = get_qb_payments_url("/quickbooks/v4/customers/#{qb_creds&.customer_id}/cards/#{card["id"]}")
          send_request(url, 'delete', {}, {}, app_name, current_user)
        else
          qb_creds&.update(source_id: card["id"], source_type: 'card')
        end
      end
    end
  end
end
