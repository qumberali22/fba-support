class Api::V2::DistroChargesController < ActionController::API
  before_action :authenticate_user!
  before_action :set_pending_po_index, only: [:create_charge, :mark_as_charged]
  impersonates :user

  def add_card
    user = User.find_by(id: params[:user_id])
    ((render json: {success: false, message: 'Invalid user!'}, status: 422);return) if user.blank?
    begin
      if user.distro_stripe_id.blank?
        customer = Stripe::Customer.create({email: user.email, source: params[:token]}, distro_stripe_account_creds)
        user.update_attributes(distro_stripe_id: customer.id)
      else
        Stripe::Customer.create_source( user.distro_stripe_id, {source: params[:token]}, distro_stripe_account_creds)
      end
      render json: {success: true, message: "Customer and card generated Successfully!", user: user.reload}, status: 200
    rescue => e
      render json: {success: false, error: e.message}, status: 200
    end
  end

  def list_cards
    user = User.find_by(id: params[:user_id])
    ((render json: {success: false, message: 'Invalid user!'}, status: 422);return) if user.blank?
    begin
      cards = Stripe::Customer.list_sources(user.distro_stripe_id, {object: 'card'}, distro_stripe_account_creds)
      render json: {success: true, message: "Cards fetched Successfully!", cards: cards}, status: 200
    rescue => e
      render json: {success: false, error: e.message}, status: 200
    end
  end

  def create_charge
    begin
      unless @user.distro_stripe_id.present?
        UserMailer.send_invalid_distro_card_notification(@user).deliver_now
        ((render json: {success: false, message: 'User has not added the valid payment details!'}, status: 422);return)
      end

      credit = @user.credit_amount.to_f
      amount = params[:amount].to_f
      distro_history = @pending_po_index.distro_histories.new(action_time: DateTime.now, action_type: "charge", credit: credit)
      if credit > 0.0
        if credit >= amount
          @user.update(credit_amount: (credit - amount))
          credit_used = amount
          amount = 0
        else
          @user.update(credit_amount: 0.0)
          amount = amount - credit
          credit_used = credit
        end
      else
        @user.update(credit_amount: 0.0)
        amount = amount + credit.abs
      end
      distro_history.charged_amount = amount
      distro_history.credit_used = credit_used
      if amount <= 0
        @pending_po_index.update(charged: true, charged_at: Time.now, charged_amount: params[:amount].to_f, charged_by_card: amount, credit_used: credit_used)
        distro_history.save
        ((render json: {success: true, pending_po_index: @pending_po_index.reload, order_data: order_data}, status: 200);return)
      end

      payloads = {customer: @user.distro_stripe_id,
        amount: (amount * 100).to_i,
        currency: "usd",
        description: "Pending Po Index Payment: #{@pending_po_index.po_code || @pending_po_index.po_name}",
        metadata: {
          type: "Pending Po Index",
          id: @pending_po_index.id,
          total: amount,
          name: @pending_po_index.po_code || @pending_po_index.po_name
        }
      }
      payloads[:source] = params[:source] if params[:source].present?
      charge = Stripe::Charge.create(payloads, distro_stripe_account_creds)
      @pending_po_index.update(charged: true, charged_at: Time.now, distro_stripe_charge_id: charge.id, charged_amount: params[:amount].to_f, charged_by_card: amount, credit_used: credit_used)
      distro_history.save

      render json: {success: true, charge: charge, pending_po_index: @pending_po_index.reload, order_data: order_data}, status: 200
    rescue => e
      @pending_po_index.update(charged: false)
      UserMailer.send_invalid_distro_card_notification(@user).deliver_now
      render json: {success: false, message: e.message, pending_po_index: @pending_po_index.reload, order_data: order_data}, status: 422
    end
  end

  def mark_as_charged
    ((render json: {success: false, message: 'Missing Parameter!'}, status: 422);return) if params[:amount].blank?
    @pending_po_index.update(charged: true, charged_at: Time.now, charged_amount: params[:amount].to_f)
    render json: {success: true, pending_po_index: @pending_po_index.reload, order_data: order_data}, status: 200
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
