class Api::V2::FbaRemovalOrdersController < ActionController::API
  before_action :authenticate_user!
  before_action :set_fba_removal_order, only: [:update]

  def index
    @removal_orders = current_user.fba_fulfillment_removal_order_details.page(params[:page_num] || 1).per(params[:per_page] || 10).as_json(current_user: current_user)
    total_records = @removal_orders.count
    render json: {
      fba_removal_orders: @removal_orders,
      total_records: total_records
    }
  end

  def update
    ((render json: {success: false, message: 'Missing Parameters!'}, status: 422);return) if params[:inventory_action].blank?
    ((render json: {success: false, message: 'Invalid inventory action!'}, status: 422);return) unless FbaFulfillmentRemovalOrderDetail::INVENTORY_ACTIONS.include? params[:inventory_action]
    @fba_removal_order.update(inventory_action: params[:inventory_action])

    render json: {
      fba_removal_order: @fba_removal_order.as_json(current_user: current_user)
    }
  end

  private

  def set_fba_removal_order
    @fba_removal_order = FbaFulfillmentRemovalOrderDetail.find(params[:id])
  end

end
