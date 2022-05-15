class Api::V2::DistroChargesController < ActionController::API
  include ::ChargesHelper
  before_action :authenticate_user!
  before_action :set_pending_po_index, only: [:create_charge, :mark_as_charged, :payment_status]

  def add_card
    user = User.find_by(id: params[:user_id])
    ((render json: {success: false, message: 'Invalid user!'}, status: 422);return) if user.blank?
    begin
      user.qb_accounts.find_or_create_by(name: 'distro')
      add_customer(user, "distro") if user.distro&.customer_id.blank?
      ((render json: {message: "Customer not created successfully!", success: false}, status: 422);return) if user.distro&.customer_id.blank?
      url = get_qb_payments_url("/quickbooks/v4/customers/#{user.distro&.customer_id}/cards/createFromToken")
      result = send_request(url, 'post', {value: params[:token]}, {}, "distro", user)
      user.qb_accounts.find_or_create_by(name: "distro").update_columns(source_id: result[:result]["id"], source_type: 'card') if result[:result].present? && result[:code] == 200
      render json: {card: result[:result], success: result[:code] == 200, message: result[:message]}, status: result[:code]
    rescue => e
      render json: {success: false, error: e.message}, status: 200
    end
  end

  def add_bank
    user = User.find_by(id: params[:user_id])
    ((render json: {message: "Missing Parameter!", success: true}, status: 422);return) if params[:token].blank?
    user.qb_accounts.find_or_create_by(name: 'distro')
    add_customer(user, "distro") if user.distro&.customer_id.blank?
    ((render json: {message: "Customer not created successfully!", success: false}, status: 422);return) if user.distro&.customer_id.blank?
    url = get_qb_payments_url("/quickbooks/v4/customers/#{user.distro&.customer_id}/bank-accounts/createFromToken")
    result = send_request(url, 'post', {value: params[:token]}, {}, "distro", user)
    user.qb_accounts.find_or_create_by(name: "distro").update_columns(source_id: result[:result]["id"], source_type: 'bank_account') if result[:result].present? && result[:code] == 200
    render json: {bank: result[:result], success: result[:code] == 200, message: result[:message]}, status: result[:code]
  rescue => e
    render json: {success: false, error: e.message}, status: 200
  end

  def distro_history
    params[:filters_hash] = JSON.parse(params[:filters_hash]) rescue params[:filters_hash]
    distro_histories = map_filters(params[:filters_hash]).order("distro_histories.created_at")
    total_records = distro_histories.count
    distro_histories = distro_histories.page(params[:page_num] || 1).per(params[:per_page] || 10) unless params[:without_pagination].to_s.downcase == "true"
    if @user.nil?
      render json: {success: true, payment_history: distro_histories, total_records: total_records }, status: 200
    else
      render json: {success: true, payment_history: distro_histories, total_records: total_records, distribution: { distribution_name: @user&.company&.distribution_name, distribution_logo: @user&.company&.distribution_logo, distribution_address: @user.company.addresses.where(default_address: true)&.last } }, status: 200
    end
  end

  def map_filters(filters_hash)
    distro_histories = DistroHistory.where(pending_po_index_id: PendingPoIndex.where(distro_user_id: current_user.id).pluck(:id)).left_outer_joins(pending_po_index: [vendor: :user])
    return distro_histories if filters_hash.blank? || filters_hash[:filters].blank?
    filters_hash[:filters].each do |filter|
      case filter[:field]
      when "user_id"
        distro_histories = distro_histories.where(users: {id: filter[:value]})
        @user = User.find_by(id: filter[:value])
      when "po_code"
        distro_histories = distro_histories.where("pending_po_indices.po_code = ? or pending_po_indices.po_name = ? ", filter[:value], filter[:value])
      end
    end
    distro_histories
  end

  def list_cards
    user = User.find_by(id: params[:user_id])
    ((render json: {success: false, message: 'Invalid user!'}, status: 422);return) if user.blank?
    ((render json: {success: false, message: 'Invalid user!'}, status: 422);return) if user.distro&.customer_id.blank?
    begin
      url = get_qb_payments_url("/quickbooks/v4/customers/#{user.distro&.customer_id}/cards")
      cards = send_request(url, 'get', {}, {}, "distro", user)
      cards = (cards[:result].blank?) ? [] : cards[:result]
      render json: {success: true, message: "Cards fetched Successfully!", cards: cards.to_a}, status: 200
    rescue => e
      render json: {success: false, error: e.message}, status: 200
    end
  end

  def payment_status
  ((render json: {message: " No charge ID present", success: false}, status: 422);return) if @pending_po_index.distro_qb_charge_id.nil?
    url = get_qb_payments_url("/quickbooks/v4/payments/echecks/#{@pending_po_index.distro_qb_charge_id}")
    @user = @pending_po_index.vendor.user
    charge = send_request(url, 'get', {}, {}, "distro", @user)
    if charge[:result]["status"] == 'DECLINED'
      distro_history = @pending_po_index.distro_histories.where(action_type: "charge", source: 'bank').last
      @pending_po_index.update(qb_source_type: nil, charged: nil, invoice_status: 3, distro_qb_charge_id: nil, charged_at: nil, charged_amount: nil, charged_by_card: nil, credit_used: nil)
      credit = distro_history.credit_before
      credit_amount = @user.credit_amount
      @user.update_columns(credit_amount: credit_amount + credit)
      @pending_po_index.distro_histories.create(action_time: DateTime.now, action_type: "payment reversed", credit: credit_amount + credit, credit_used: credit, note: 'Payment method declined! User credit reversed', credit_before: credit_amount)
      ((render json: {success: false, charge: charge[:result], message: 'Payment Declined!'}, status: 200);return)
    elsif charge[:result]["status"] == 'PENDING'
      ((render json: {success: true, charge: charge[:result], message: 'Invoice has already been requested! It may take upto 5 business days for payment to confirm!'}, status: 200);return)
    end
    ((render json: {message: "Payment Completed", charge: charge[:result], success: true}, status: 200);return)
  end

  def list_cards_and_banks
    user = User.find_by(id: params[:user_id])
    add_customer(user, "distro") if user.distro&.customer_id.blank?
    ((render json: {message: "Customer not created successfully!", success: false}, status: 422);return) if user.distro&.customer_id.blank?
    ((render json: {success: false, message: 'Invalid user!'}, status: 422);return) if user.blank?
    ((render json: {success: false, message: 'Invalid user!'}, status: 422);return) if user.distro&.customer_id.blank?
    begin
      url = get_qb_payments_url("/quickbooks/v4/customers/#{user.distro&.customer_id}/bank-accounts")
      banks = send_request(url, 'get', {}, {}, "distro", user)
      banks = (banks[:result].blank?) ? [] : banks[:result]
      # url = get_qb_payments_url("/quickbooks/v4/customers/#{user.distro&.customer_id}/cards")
      # cards = send_request(url, 'get', {}, {}, "distro", user)
      # cards = (cards[:result].blank?) ? [] : cards[:result]
      render json: {success: true, message: "Banks fetched Successfully!", banks: banks.to_a}, status: 200
    rescue => e
      render json: {success: false, error: e.message}, status: 500
    end
  end

  def create_charge
    ((render json: { message: 'Payments are paused for now.', success: false }, status: 422);return)
    begin
      unless @user.distro&.customer_id.present?
        UserMailer.send_invalid_distro_card_notification(@user).deliver_now
        ((render json: {success: false, message: 'User has not added the valid payment details!'}, status: 422);return)
      end
      with_order_data = params[:with_order_data] == false ? false : true
      credit_used = 0.0
      credit = @user.credit_amount.to_f
      amount = params[:amount].to_f
      distro_history = @pending_po_index.distro_histories.new(action_time: DateTime.now, action_type: "charge", credit_before: credit, source: params[:source_type])
      if credit > 0.0
        if credit >= amount
          user_credit_amount = credit - amount
          credit_used = amount
          distro_history.credit = credit - amount
          amount = 0
        else
          user_credit_amount = 0.0
          amount = amount - credit
          credit_used = credit
          distro_history.credit = 0.0
        end
        distro_history.credit_used = credit_used
      else
        distro_history.credit_used = credit.abs
        amount = amount + credit.abs
        user_credit_amount = 0.0
      end
      distro_history.amount = params[:amount].to_f
      distro_history.charge_by_qb = amount
      if amount <= 0
        @pending_po_index.update(charged: true, invoice_status: 1, charged_at: Time.now, charged_amount: params[:amount].to_f, charged_by_card: amount, credit_used: credit_used * (-1))
        distro_history.save
        ((render json: {success: true, pending_po_index: @pending_po_index.as_json({required_for_arrived: true, required_for_distro_charge: true}), order_data: order_data}, status: 200);return) unless with_order_data
        ((render json: {success: true, pending_po_index: @pending_po_index.as_json({required_for_arrived: true, required_for_distro_charge: true})}, status: 200);return)
      end
      # if params[:source_type] == "card"
      #   payloads = {
      #     amount: amount,
      #     currency: "USD",
      #     context: {
      #       mobile: "false",
      #       isEcommerce: "true"
      #     },
      #     description: "Pending Po Index Payment: #{@pending_po_index.formatted_po_name}",
      #     cardOnFile: params[:source]
      #   }
      #   url = get_qb_payments_url("/quickbooks/v4/payments/charges")
      # else
      if amount.zero?
        @pending_po_index.update(charged: true, invoice_status: 1, charged_at: Time.now, charged_amount: params[:amount].to_f, charged_by_card: amount, credit_used: credit_used * (-1))
        distro_history.save
        @user.update(credit_amount: user_credit_amount)
      else
        payloads = {
          description: "Pending Po Index Payment: #{@pending_po_index.formatted_po_name}",
          paymentMode: "WEB",
          amount: amount,
          bankAccountOnFile: params[:source]
        }
        url = get_qb_payments_url("/quickbooks/v4/payments/echecks")
      # end
        charge = send_request(url, 'post', payloads, {}, "distro", @user)
        if ['PENDING', 'SUCCEEDED'].include?(charge[:result]["status"])
          @pending_po_index.update(charged: true, invoice_status: 2, charged_at: Time.now, distro_qb_charge_id: charge[:result]["id"], charged_amount: params[:amount].to_f, charged_by_card: amount, credit_used: credit_used * (-1), qb_source_type: params[:source_type])
          @pending_po_index.update(invoice_status: 1) if ['SUCCEEDED'].include?(charge[:result]["status"])
          distro_history.save
          @user.update(credit_amount: user_credit_amount)
        end
      end
      render json: { charge: charge[:result], pending_po_index: @pending_po_index.as_json({required_for_arrived: true, required_for_distro_charge: true}), order_data: order_data, success: charge[:code] == 200, message: charge[:message]}, status: charge[:code] unless with_order_data
      render json: { charge: charge[:result], pending_po_index: @pending_po_index.as_json({required_for_arrived: true, required_for_distro_charge: true}), success: charge[:code] == 200, message: charge[:message]}, status: charge[:code] if with_order_data
    rescue => e
      @pending_po_index.update(charged: false)
      UserMailer.send_invalid_distro_card_notification(@user).deliver_now
      render json: {success: false, message: e.message, pending_po_index: @pending_po_index.reload, order_data: order_data}, status: 422 unless with_order_data
      render json: {success: false, message: e.message, pending_po_index: @pending_po_index.reload}, status: 422 if with_order_data
    end
  end

  def mark_as_charged
    ((render json: {success: false, message: 'Missing Parameter!'}, status: 422);return) if params[:amount].blank?
    ((render json: {success: false, message: 'User credit has been updated recently, please reload and try again!'}, status: 422);return) unless @user.credit_amount.to_f == params[:credit].to_f

    credit_used = 0.0
    credit_before = @user.credit_amount.to_f
    credit = @user.credit_amount.to_f
    amount = params[:amount].to_f
    if credit > 0.0
      if credit >= amount
        @user.credit_amount = (credit - amount)
        credit_used = amount * -1
        amount = 0
      else
        @user.credit_amount = 0.0
        amount = amount - credit
        credit_used = credit * -1
      end
    else
      @user.credit_amount = 0.0
      amount = amount + credit.abs
      credit_used = credit.abs
    end
    @pending_po_index.update(charged: true, invoice_status: 1, charged_at: Time.now, charged_amount: params[:amount].to_f, charged_by_card: amount, credit_used: credit_used)
    if @pending_po_index.save
      @user.save
      distro_history = @pending_po_index.distro_histories.create(action_time: DateTime.now, action_type: "mark as charge", credit: @user.credit_amount, amount: params[:amount].to_f, credit_used: credit_used, source: params[:source], note: params[:note], charge_by_qb: amount, credit_before: credit_before)
    end
    render json: {success: true, pending_po_index: @pending_po_index.reload}, status: 200
  end

  def update_charge_amount
    render json: {success: false, message: "Missing params"}, status: 422 if params[:id].blank? || params[:amount].blank?
    distro_history = DistroHistory.find_by(id: params[:id])
    old_amount = distro_history.charge_by_qb.to_f
    params[:amount] = params[:amount].to_f
    if old_amount > params[:amount]
      changed_amount = old_amount - params[:amount]
      distro_history.update(charge_by_qb: params[:amount], credit_used: distro_history.credit_used.to_f - changed_amount, credit: distro_history.credit.to_f - changed_amount)
      distro_history.pending_po_index.vendor.user.update(credit_amount: distro_history.pending_po_index.vendor.user.credit_amount.to_f - changed_amount)
    elsif old_amount < params[:amount]
      changed_amount = params[:amount] - old_amount
      distro_history.update(charge_by_qb: params[:amount], credit_used: distro_history.credit_used.to_f + changed_amount, credit: distro_history.credit.to_f  + changed_amount)
      distro_history.pending_po_index.vendor.user.update(credit_amount: distro_history.pending_po_index.vendor.user.credit_amount.to_f + changed_amount)
    end
    render json: {success: true, distro_history: distro_history.reload}, status: 200
  end

  private

  def order_data
    filtered_records = PendingPo.joins(:pending_po_index, vendoritem: [vendor: :user])
    filtered_records_by_order = filtered_records.where(pending_po_indices: {order_id: @pending_po_index.order_id}).order(created_at: :desc).group(['pending_po_indices.order_id']).select(("pending_po_indices.order_id, SUM(order_quantity * pending_pos.cost) as order_cost, SUM(received_quantity) as received_quantity, SUM(order_quantity) as order_quantity, SUM(quantity_on_invoice) as invoiced_quantity, SUM(quantity_on_invoice * pending_pos.cost) as invoiced_cost, SUM(order_quantity * pending_pos.cost) as order_cost, SUM(received_quantity * pending_pos.cost) as received_cost"))
    order_data = filtered_records_by_order.map(&:attributes).first
    order_data = GenerateFileOutputService.single_order_po_information(order_data) if order_data
  end

  def distro_stripe_account_creds
    {api_key: ENV["DISTRO_STRIPE_SECRET_KEY"]}
  end

  def set_pending_po_index
    ((render json: {success: false, message: 'Missing Parameter!'}, status: 422);return) if params[:pending_po_index_id].blank?
    @pending_po_index = PendingPoIndex.find_by(id: params[:pending_po_index_id])
    @user = @pending_po_index.vendor.user
  end
end
