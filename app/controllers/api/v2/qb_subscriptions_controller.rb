class Api::V2::QbSubscriptionsController < ActionController::API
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

  private

  def qb_subscriptions_params
    params[:qb_subscription] = (JSON.parse(params[:qb_subscription]) rescue params[:qb_subscription])
    params.require(:qb_subscription).permit(
      :plan_id,
      :user_id
    )
  end

end
