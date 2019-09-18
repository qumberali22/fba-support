class Api::V2::VendorItemsController < ApplicationController
  def index
    vendor = Vendor.find(params[:vendor_id])
    vendor_items = vendor.vendoritems.joins(:vendorasin)
    vendor_items = vendor_items.page(params[:page] || 1).per(params[:per] || 10)
    render json: {vendor_items: vendor_items}
  end
end
