class Api::V2::VendorAsinsController < ActionController::API
  before_action :authenticate_user!
  impersonates :user

  def update_distro_cost
    vendorasin = Vendorasin.find_by(id: params[:id])
    ((render json: {success: false, message: 'Invalid Asin ID!'}, status: 422);return) if vendorasin.blank?
    ((render json: {success: false, message: 'Missing Parameter!'}, status: 422);return) if [params[:cost], params[:order_id]].any?(&:blank?)
    asin_with_cost = vendorasin.asin_with_costs.where(order_id: params[:order_id]).first_or_create
    asin_with_cost.update(cost: params[:cost])
    render json: {status: true, message: 'Updated Successfully!', asin_with_cost: asin_with_cost}, status: 200
  end

end
