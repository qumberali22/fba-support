class Api::V2::ChargesController < ActionController::API
  before_action :authenticate_user!

  def index

    if current_user.stripe_id.present?
      customer = Stripe::Customer.retrieve(current_user.stripe_id)
      render json: {
        cards: customer.sources.all,
        success: true
      }
    else
      render json: {
        cards: [],
        success: true
      }
    end
  end

  def by_user
    user = User.find_by(id: params[:id])
    if user.stripe_id.present?
      customer = Stripe::Customer.retrieve(user.stripe_id)
      updated_coupone = customer.subscriptions.data[0].try(:discount).try(:coupon).try(:id)
      user.update(coupon_code: updated_coupone)
      render json: {
        customer: customer,
        cards: customer.sources.all,
        coupon_code: updated_coupone,
        success: true
      }
    else
      render json: {
        customer: {},
        cards: [],
        success: false
      }
    end
  end

  def create_customer
    begin
      customer = Stripe::Customer.create(email: current_user.email)
      current_user.update_columns(stripe_id: customer.id)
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
    begin
      if current_user.stripe_id.present?
        customer = Stripe::Customer.retrieve(current_user.stripe_id)
      else
        customer = Stripe::Customer.create(email: current_user.email)
        current_user.update_attributes(stripe_id: customer.id)
      end

      card = customer.sources.create(source: params[:token])
      render json: {
        card: card,
        success: true
      }
    rescue => e
      render json: {
        success: false,
        error: e.to_s
      }
    end
  end

  def delete_card
    begin
      stripe_id = current_user.stripe_id

      if stripe_id.present?
        response = Stripe::Customer.delete_source(stripe_id,params[:id])
        if response.deleted
          render json: {
            response: response,
            success: true
          }
        else
          render json: {
            success: false,
            error: 'Unable to remove credit card!'
          }
        end
      else
        render json: {
          error: 'User does not exist on Stripe !',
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

  def create_charge
    params[:amount] = params[:amount] || 0
    params[:amount] = params[:amount].to_f
    unless params[:amount] > 0
      render json: {
        success: false,
        error: 'Only valid amount can be charged !'
      }
      return
    end

    begin
      user = User.find_by(id: params[:id])
      if user.stripe_id.present?
        customer = Stripe::Customer.retrieve(user.stripe_id)
      else
        render json: {
          success: false,
          error: 'User has not added the card details!'
        }
        UserMailer.send_invalid_card_notification(user).deliver_now
        return
      end

      amount = params[:amount] * 100

      charge = Stripe::Charge.create(customer: user.stripe_id,
                                     amount: (amount).to_i,
                                     currency: "usd",
                                     description: "Invoice Payment" )
      response = {
        success: true,
        charge: charge
      }
    rescue => e
      response = {
        success: false,
        error: e.to_s
      }
      UserMailer.send_invalid_card_notification(user).deliver_now
    end
    render json: response
  end

  def update_default_card
    begin
      stripe_id = current_user.stripe_id

      if stripe_id.present?
        customer = Stripe::Customer.update(stripe_id, { default_source: params[:card_id] })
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
end
