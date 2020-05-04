class Api::V2::UsersController < ActionController::API
  before_action :authenticate_user!
  impersonates :user

  def index
    if current_user.admin?
      @users = User.all
      total_records = @users.count
      @users = @users.page(params[:page] || 1).per(params[:per_page] || 10)
      response = {
        users: @users,
        total_records: total_records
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

  def remove_account
    user = User.find_by(id: params[:id]).presence || current_user
    user.destroy
    render json: ({
      success: true,
      user: user
    }), status: 200
  end

  def all_users
    ((render json: {success: false, message: "You are not allowed to do this action"}, status: 422);return) unless current_user.admin?
    users = User.select("id, first_name, last_name")
    render json: {success: true, users: users.as_json({for_drop_down: true})}
  end

  private

  def vendor_params
    params[:vendor] = JSON.parse(params[:vendor]);
    params.require(:vendor).permit(:name)
  end
end
