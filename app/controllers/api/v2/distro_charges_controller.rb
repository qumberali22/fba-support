class Api::V2::DistroChargesController < ActionController::API
  before_action :authenticate_user!
  impersonates :user

  def add_card
    begin
      if current_user.distro_stripe_id.present?
        customer = Stripe::Customer.retrieve(current_user.distro_stripe_id, distro_stripe_account_creds)
      else
        customer = Stripe::Customer.create({email: current_user.email}, distro_stripe_account_creds)
        current_user.update_attributes(distro_stripe_id: customer.id)
      end

      card = customer.sources.create(source: params[:token])
      Stripe::Customer.update(customer.id, { default_source: card.id }, distro_stripe_account_creds)
      render json: {card: card, success: true}, status: 200
    rescue => e
      render json: {success: false, error: e.message}, status: 200
    end
  end

  def create_charge
    pending_po_index = PendingPoIndex.find_by(id: params[:pending_po_index_id])
    user = pending_po_index.vendor.user
    begin
      if user.distro_stripe_id.present?
        customer = Stripe::Customer.retrieve(user.distro_stripe_id, distro_stripe_account_creds)
      else
        UserMailer.send_invalid_distro_card_notification(user).deliver_now
        ((render json: {success: false, message: 'User has not added the valid payment details!'}, status: 422);return)
      end

      charge = Stripe::Charge.create({customer: user.distro_stripe_id,
        amount: params[:amount].to_f,
        currency: "usd",
        description: "Pending Po Index Payment: #{pending_po_index.po_code || pending_po_index.po_name}",
        metadata: {
          type: invoice_model,
          id: pending_po_index.id,
          total: params[:amount],
          name: pending_po_index.name
        }
      }, distro_stripe_account_creds)
      pending_po_index.update(charged: true, paid_at: Time.now, distro_stripe_charge_id: charge.id)

      render json: {success: true, charge: charge}, status: 200
    rescue => e
      pending_po_index.update(charged: false)
      UserMailer.send_invalid_distro_card_notification(user).deliver_now
      render json: {success: false, message: e.message }, status: 422
    end
  end

  private

  def distro_stripe_account_creds
    {api_key: ENV["DISTRO_STRIPE_SECRET_KEY"]}
  end
end
