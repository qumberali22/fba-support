class Api::V2::VendorItemsController < ApplicationController
  def index
    vendor = Vendor.find_by(id: params[:vendor_id])
    if vendor.nil?
      render json: {status: 400, message: "Please select vendor!"}
      return
    else
      vendor_items = vendor.vendoritems.joins(:vendorasin)
      vendor_items = vendor_items.page(params[:page] || 1).per(params[:per] || 10)
      render json: {vendor_items: vendor_items}
    end
  end
end
