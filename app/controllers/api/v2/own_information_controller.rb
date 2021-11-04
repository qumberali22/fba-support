class OwnInformationController < ApplicationController
  before_action :authenticate_user!
  impersonates :user



  def update_ipi_limits_for_storage
    OwnInformation.find_or_create_by(user_id: current_user.id).update(
      total_standard_storage: params['total_standard_storage'],
      total_oversize_storage: params['total_oversize_storage'],
      total_clothing_storage: params['total_clothing_storage'],
      total_footwear_storage: params['total_footwear_storage']
    )
  end

end
