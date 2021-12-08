class Api::V2::OwnInformationController < ActionController::API
  before_action :authenticate_user!
  impersonates :user

  def update_ipi_limits_for_storage
    params.merge!({'last_updated_at'=> Time.now})
    if OwnInformation.find_or_create_by(user_id: current_user.id).update(
      ipi_storage_params
    )
      response = { success: true, own_information: current_user.own_information.as_json }
    else
      response = { success: false, message: 'Could not update! An error occured' }
    end
    render json: response
  end

  def ipi_storage_information
    response =  { success: false, message: 'Storage Information not available yet!' } if current_user.own_information.nil?
    response =  { success: true, own_information: current_user.own_information.as_json } unless current_user.own_information.nil?
    render json: response
  end

  def ipi_storage_params
    params.permit(:total_standard_storage, :total_oversize_storage, :total_clothing_storage, :total_footwear_storage, :last_updated_at)
  end
end
