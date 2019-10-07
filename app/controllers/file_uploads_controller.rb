class FileUploadsController < ApplicationController
  def show
    @file_upload = FileUpload.find_by(id: params[:id])
  end
end
