class Api::V2::QbSubscriptionsController < ActionController::API
  include ::ChargesHelper
  before_action :authenticate_user!
  impersonates :user

  def index
    render json: {subscriptions: current_user.qb_subscription.as_json, message: "Fetched Successfully!"}, status: 200
  end

  def create
    qb_subscription = QbSubscription.create(qb_subscriptions_params)
    render json: {subscription: qb_subscription.as_json, message: "Fetched Successfully!"}, status: 200
  end

  def plans
    render json: {plans: QbPlan.all, message: "Fetched Successfully!"}, status: 200
  end

  def destroy
    qb_subscription = QbSubscription.find_by_id(params[:id])

    ((render json: {success: false, message: "Subscription doesn't exist!."}, status: 404);return) if qb_subscription.nil?
    ((render json: {success: false, message: "User has not added the valid payment details!"}, status: 422);return) if current_user.qb_customer_id.blank?
    result = ChargeSubscription.new.refund_from_qb(qb_subscription)
    qb_subscription.destroy if result[:code] == 200
    render json: {cards: result[:result], success: (result[:code] == 200) ? true : false, message: result[:message]}, status: result[:code]
  end

  private

  def qb_subscriptions_params
    params[:qb_subscription] = (JSON.parse(params[:qb_subscription]) rescue params[:qb_subscription])
    params.require(:qb_subscription).permit(
      :qb_plan_id,
      :user_id
    )
  end

end
