class Api::V3::WalmartFilesController < ActionController::API

  def update_output_url
    @file_upload = FileUpload.find_by(id: params[:id])
    return render json: {success: false, message: "File Object Not Found"} if @file_upload.nil?

    if @file_upload.update(output_file_url: params[:url], output_file_name: params[:file_name])
      PostProcessingOfWalmartFileWorker.perform_async(@file_upload.id)
      render json: {success: true, message: "File Object Update Successfully!"}
    end
  end

  def update_file_progress
    @file_upload = FileUpload.find_by(id: params[:id])
    @file_upload.update(progress: params[:progress])
    render json: {message: "Progress Updated!", progress: @file_upload.progress}
  end
end
