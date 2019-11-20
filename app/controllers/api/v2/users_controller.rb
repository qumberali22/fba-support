class Api::V2::UsersController < ActionController::API
  before_action :authenticate_user!

  def index
    if current_user.admin?
      @users = User.all
      response = {
        users: @users
      }
    else
      response = {
        status: 404,
        message: "You are not allowed to do this action",
        users: []
      }
    end
    render json: response
  end

  def add_vendor
    vendor = current_user.vendors.create(vendor_params)
    if vendor.save
      response = {
        vendor: vendor,
        message: "Vendor Created successfully!",
        status: 200
      }
    else
      response = {
        message: vendor.errors.full_messages,
        status: 404
      }
    end
    render json: response
  end

  private

  def vendor_params
    params[:vendor] = JSON.parse(params[:vendor]);
    params.require(:vendor).permit(:name)
  end
end
