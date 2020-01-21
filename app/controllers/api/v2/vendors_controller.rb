class Api::V2::VendorsController < ActionController::API
  before_action :authenticate_user!
  def index
    @vendors = if current_user.admin?
                 Vendor.all
               else
                 current_user.vendors
               end
    render json: {
      success: true,
      vendors: @vendors.page(params[:page]).per(params[:per]),
      total_records: @vendors.count
    }
  end

  def show

  end

  def create
    @vendor = Vendor.create(vendor_params)
    if @vendor.save
      response = {
        success: true,
        vendor: @vendor
      }
    else
      response = {
        success: false,
        message: @vendor.errors.full_messages
      }
    end
    render json: response
  end

  def update
    @vendor = Vendor.find_by(id: params[:id])
    if @vendor.update(vendor_params)
      response = {
        success: true,
        vendor: @vendor
      }
    else
      response = {
        success: false,
        message: @vendor.errors.full_messages
      }
    end
    render json: response
  end

  def destroy
    @vendor = Vendor.find_by(id: params[:id])
    if @vendor.deleteable?
      @vendor.destroy
      response = {
        success: true,
        vendor: @vendor
      }
    else
      response = {
        success: false,
        message: "This vendor contains data for POs so it cannot be deleted!"
      }
    end
  end

  private

  def vendor_params
    
  end
end
