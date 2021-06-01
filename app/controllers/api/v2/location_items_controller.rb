class Api::V2::LocationItemsController < ActionController::API
  before_action :authenticate_user!
  impersonates :user


  def update
    @location_item = LocationItem.find(params[:id])
    if @location_item.update(update_params)
      response = {success: true, message: "Update Successfully!"}
    else
      response = {success: true, message: @location_item.errors.full_messages.join(", ")}
    end

    render json: response
  end

  def destroy
    @location_item = LocationItem.find(params[:id])
    @location_item.destroy
    render json: {success: true, message: "Deleted Successfully!"}
  end

  private

  def update_params
    params[:location_item] = JSON.parse params[:location_item] rescue params[:location_item]
    params.require(:pending_po_index).permit(
      :sellable_quantity,
      :unsellable_quantity,
      :location_id)
  end

end
