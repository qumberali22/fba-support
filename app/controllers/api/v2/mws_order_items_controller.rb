class Api::V2::MwsOrderItemsController < ActionController::API
  before_action :authenticate_user!

  def update
    mws_order_item = MwsOrderItem.find_by(id: params[:id])
    ((render json: {success: false, message: "Invalid mws order item id."}, status: 404);return) if mws_order_item.blank?
    mws_order_item.update(mws_order_items_params)
    render json: {success: true, message: "Updated Successfully!", mws_order_item: mws_order_item}, status: 200
  end

  def mws_order_items_params
    params[:mws_order_item] = (JSON.parse(params[:mws_order_item]) rescue params[:mws_order_item])
    params.require(:mws_order_item).permit(
      :retailer_purchase_cost
    )
  end


end
