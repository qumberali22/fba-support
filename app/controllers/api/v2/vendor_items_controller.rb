class Api::V2::VendorItemsController < ApplicationController
  def index
    vendor_items = Vendoritem.joins(:vendor).where(vendors: {user_id: current_user.id})
    if params[:vendor_id].present?
      vendor_items = vendor_items.where(vendors: {id: params[:vendor_id]})
    end
    filter_records
    vendor_items = vendor_items.joins(:vendorasin).page(params[:filters_hash][:pageNumber] || 1).per(params[:filters_hash][:limit] || 10)
    render json: {vendor_items: vendor_items}
  end
end
