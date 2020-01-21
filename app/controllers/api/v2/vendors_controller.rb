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
end
