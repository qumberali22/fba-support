class Api::V2::WarehousesController < ActionController::API
  before_action :authenticate_user! unless Rails.env.development?
  before_action :check_warehouse, only: [:add_user_to_warehouse, :users]
  before_action :set_warehouse, only: [:add_user_to_warehouse, :users]
  impersonates :user

  def index
    @warehouses = Warehouse.owner_warehouses.or(Warehouse.where(id: current_user&.warehouse&.id))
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
      @warehouse.update(user_id: current_user.id)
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
      response = {
        success: true,
        warehouse: @warhouse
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
      user.update(role_id: role.id, warehouse_manager_id: current_user.id, warehouse_id: current_user&.warehouse&.id)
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
    @users = @warehouse.workers
    filter_records
    sort_records

    render json: {
      success: true,
      users: @users.page(params[:page]).per(params[:per]),
      total_records: @users.count
    }
  end

  private

  def warehouse_params
    params[:warehouse] = JSON.parse(params[:warehouse]);
    params.require(:warehouse).permit(
      :id,
      :title,
      :address_line_1,
      :address_line_2,
      :city,
      :state_or_province,
      :zipcode,
      :country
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

  def filter_records
    params[:filters_hash] = JSON.parse(params[:filters_hash])
    filters = params[:filters_hash][:filters] || [];
    return if filters.count <= 0

    format_filters
    user_filter_string = "lower(email) LIKE :search_term OR lower(first_name) LIKE :search_term OR lower(last_name) LIKE :search_term"
    filters.each do |filter|
      @users = @users.where(user_filter_string, search_term: "%#{filter[:value].downcase}%") if (filter[:field] == "keyword" and filter[:value].present?)
    end
  end


  def format_filters
    params[:filters_hash][:filters].each do |filter|
      if filter[:field] == "status" or filter[:field] == "condition"
        next unless filter[:value].present?
        filter[:value] = [filter[:value]] if !(filter[:value].kind_of?(Array))#converting single string search to array to make search uniform with IN Operator for queries
        filter[:value] = filter[:value].select{|val| val.present? }
      end
    end
  end

  def sort_records
    sortOptions = params[:filters_hash][:sortOptions] || {};
    return if sortOptions.length <= 0

    order_string = FiltersService.get_order_string_for_invoies sortOptions

    if order_string != ''
      @users = @users.order(order_string)
    end
  end

end
