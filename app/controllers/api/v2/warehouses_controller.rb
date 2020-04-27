class Api::V2::WarehousesController < ActionController::API
  before_action :authenticate_user! unless Rails.env.development?
  before_action :check_warehouse, only: [:add_user_to_warehouse, :users]
  before_action :set_warehouse, only: [:add_user_to_warehouse, :users]
  impersonates :user

  def index
    @warehouses = Warehouse.all
    render json: {
      success: true,
      warehouse: @warehouses
    }
  end

  def show
    @warehouse = Warehouse.find_by(id: params[:id])
    render json: ({
      success: true,
      warehouse: @warhouse
    }), status: 200
  end

  def new
    @warehouse = Warehouse.new
  end

  def create
    @warehouse = Warehouse.new(warehouse_params)
    if @warehouse.save
      response = {
        success: true,
        warehouse: @warehouse
      }
      code = 200
    else
      response = {
        success: false,
        message: @warehouse.errors.full_messages
      }
      code = 401
    end
    render json: (response), status: code
  end

  def update
    @warehouse = Warehouse.find_by(id: params[:id])
    if @warehouse.update(warehouse_params)
    else
    end
    render json: {
      success: true,
      warehouse: @warhouse
    }
  end

  def destroy
    @warehouse = Warehouse.find_by(id: params[:id])
    @warehouse.destroy
    render json: {
      success: true,
      warehouse: @warhouse
    }
  end

  def add_user_to_warehouse
    user = User.new(user_params)
    if user.save
      role = Role.find_or_create_by(name: "Worker")
      user.update(role_id: role.id, warehouse_manager_id: current_user.id)
      response = {
        success: true,
        user: user
      }
      code = 200
    else
      response = {
        success: false,
        message: user.errors.full_messages
      }
      code = 401
    end
    render json: response, status: code
  end

  def users
    render json: {
      success: true,
      users: @warehouse.users
    }
  end

  private

  def warehouse_params
    params.require(:warehouse).permit(
      :id,
      :name,
      :address_line_1,
      :address_line_2,
      :city,
      :state,
      :postal_code
    )
  end

  def user_params
    params.require(:user).permit(:email, :password, :first_name, :last_name, :warehouse_id)
  end

  def check_warehouse
    if current_user.warehouse.blank?
      response = {
        success: false,
        message: "Please create a warehouse first!"
      }
      render json: response, code: 401
      return
    end
  end

  def set_warehouse
    @warehouse = current_user.warehouse
  end

end
