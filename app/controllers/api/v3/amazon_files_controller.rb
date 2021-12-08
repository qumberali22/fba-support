# frozen_string_literal: true

# Api for Amazon Catalogue Analyser
class Api::V3::AmazonFilesController < ActionController::API
  def update_file_status
    @file_upload = FileUpload.find_by(id: params[:id])
    @file_upload.update(progress: params[:progress], output_file_name: params[:output_file_name], output_file_url: params[:output_file_url])
    PostProcessingOfAmazonFileWorker.perform_async(params[:id]) if params[:output_file_url].present?
    render json: { message: 'Progress Updated!' }
  end
end
