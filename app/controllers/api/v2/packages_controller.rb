class Api::V2::PackagesController < ActionController::API
  before_action :authenticate_user!
  impersonates :user

  def update
    @package = Package.find_by(id: params[:id])
    @package.update(update_params)
    TransportContentService.new(@package.transport_content_id, nil, nil, false).upload_to_amazon if @package.present?
    render json: {success: true, message: "Update Successfully!"}, status: 200
  end

  private

  def update_params
    params[:package] = JSON.parse(params[:package]) rescue params[:package]
    params.require(:package).permit(
      :dimenstion_unit,
      :length,
      :width,
      :height,
      :weight_unit,
      :weight)
  end
end