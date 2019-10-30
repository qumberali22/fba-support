class ProcessFileJsonWorker
  include Sidekiq::Worker
  include Sidekiq::Status::Worker

  sidekiq_options retry: false, backtrace: true, queue: :critical
  def perform(file_id, retry_file = false)
    file_upload = FileUpload.find_by(id: file_id)
    unless retry_file
      GenerateEntriesWorker.perform_async(file_upload.id)
    end
  end
end
