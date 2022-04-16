# frozen_string_literal: true

# Api for Amazon Catalogue Analyser
class Api::V3::AmazonFilesController < ActionController::API
  def update_file_status
    @file_upload = FileUpload.find_by(id: params[:id])
    @file_upload.update(progress: params[:progress], output_file_name: params[:output_file_name], output_file_url: params[:output_file_url])
    if @file_upload.output_file_name == "-1"
      @file_upload.update(error_message: "No Valid Entries found", output_file_name: nil,progress: 0)
    end
    PostProcessingOfAmazonFileWorker.perform_async(params[:id]) if params[:output_file_url].present?
    render json: { message: 'Progress Updated!' }
  end
end
