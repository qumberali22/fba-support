class Api::V2::FbaRemovalOrdersController < ActionController::API
  before_action :authenticate_user!
  before_action :set_fba_removal_order, only: [:update]

  def index
    render json: {
      fba_removal_orders: current_user.fba_fulfillment_removal_order_details.as_json(current_user: current_user)
    }
  end

  def update
    ((render json: {success: false, message: 'Missing Parameters!'}, status: 422);return) if params[:inventory_action].blank?
    ((render json: {success: false, message: 'Invalid inventory action!'}, status: 422);return) unless FbaFulfillmentRemovalOrderDetail::INVENTORY_ACTIONS.include? params[:inventory_action]
    @fba_removal_order.update(inventory_action: params[:inventory_action])
    render json: {success: false, message: 'Updated Successfully!'}, status: 200
  end

  private

  def set_fba_removal_order
    @fba_removal_order = FbaFulfillmentRemovalOrderDetail.find(params[:id])
  end

end
