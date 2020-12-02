class Api::V2::OrderInvoicesController < ActionController::API
  before_action :authenticate_user!

  def update
    order_invoice = OrderInvoice.find_by_id(params[:id])
    ((render json: {success: false, message: "Order Invoice Not found!"}, status: 404);return) if order_invoice.blank?
    order_invoice.update(order_invoices_params)
    render json: {success: true, message: "Updated Successfully!", order_invoice: order_invoice}, status: 200
  end

  private

  def order_invoices_params
    params[:order_invoice] = (JSON.parse(params[:order_invoice]) rescue params[:order_invoice])
    params.require(:order_invoice).permit(
      :order_id,
      :file_url,
      :vendor_invoiced_amount
    )
  end
end
