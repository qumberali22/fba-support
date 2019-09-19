class Api::V2::VendorItemsController < ActionController::API
  def index
    vendor_items = Vendoritem.joins(:vendor).where(vendors: {user_id: current_user.id})
    if params[:vendor_id].present?
      vendor_items = vendor_items.where(vendors: {id: params[:vendor_id]})
    end
    vendor_items = vendor_items.joins(:vendorasin).page(params[:page] || 1).per(params[:per] || 10)
    render json: {vendor_items: vendor_items}
  end
end
