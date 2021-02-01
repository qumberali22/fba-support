class Api::V2::QbSubscriptionsController < ActionController::API
  include ::ChargesHelper
  before_action :authenticate_user!
  impersonates :user

  def index
    render json: {active_subscription: current_user.qb_subscription.as_json, cancelled_subscription: current_user.cancelled_qb_subscription.as_json, message: "Fetched Successfully!"}, status: 200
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
    qb_subscription.update(status: "cancelled")
    render json: {success: true, message: "Cencelled Successfully!"}, status: 200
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
