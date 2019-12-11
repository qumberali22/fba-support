class Api::V2::LocationsController < ActionController::API
  before_action :set_user, only: [:create, :update, :remove_items]
  before_action :check_authorise_user, only: [:stored_items, :create, :update, :remove_items]
  before_action :check_location_availability, only: [:create]
  after_action :update_log_history, only: [:remove_items]

  def stored_items_by_user
    vendoritems = current_user.storeditems
    render json: vendoritems.to_json
  end

  def stored_items
    vendoritems = Vendoritem.joins(:location_items)
    render json: vendoritems.to_json
  end

  def create
    ((render json: {success: false, message: 'Missing Parameters!'}, status: 422);return) if [location_params[:pallet], location_params[:row]].any?(&:blank?)
    assign_location
    @location.add_items(params[:location_items])
    render json: {success: false, message: 'Items added successfully!'}, status: 200
  end

  def update
    Location.find(params[:id]).add_items(params[:location_items])
  end

  def remove_items
    @location = Location.find(params[:id])
    @location.remove_items_from_location(params[:location_items])
  end

  private

  def check_authorise_user
    ((render json: {success: false, message: 'User is not Authorised for this action!'}, status: 401);return) unless current_user.admin?
  end

  def check_location_availability
    @location = Location.find_by(pallet: location_params[:pallet], row: location_params[:row])
    ((render json: {success: false, message: 'Location is already in use bu other user!'}, status: 401);return) if @location && @location.user_id && @location.user_id != @user.id
  end

  def update_log_history
    if @location.location_items.sum(:quantity) < 1
      lh = @location.location_histories.find_by(user_id: @user.id)
      lh.update(end_time: Time.now) if lh.present?
    end
  end

  def assign_location
    @location = Location.find_by(pallet: location_params[:pallet], row: location_params[:row])
    if @location.blank?
      @location = @user.locations.create(pallet: location_params[:pallet], row: location_params[:row])
      @user.location_histories.create(location_id: @location.id, start_time: Time.now)
    else
      @location.update(user_id: @user.id)
    end
  end

  def set_user
    ((render json: {success: false, message: 'Missing Parameters!'}, status: 422);return) if [location_params[:user_id], params[:location_items]].any?(&:blank?)
    @user = User.find(location_params[:user_id])
  end

  def location_params
    params[:location] = JSON.parse(params[:location])
    params.require(:location).permit(
      :row,
      :pallet,
      :user_id
    )
  end

end
