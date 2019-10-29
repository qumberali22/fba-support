class ProcessFileJsonWorker
  include Sidekiq::Worker
  include Sidekiq::Status::Worker

  sidekiq_options retry: false, backtrace: true, queue: :critical
  def perform(file_id, retry_file = false)
    file_upload = FileUpload.find_by(id: file_id)
    unless retry_file
      json_content = JSON.parse open("http://" + file_upload.file_url).read
      batches_count = (json_content.count < 10) ? 1 : 10
      json_content.each_slice(json_content.count / batches_count).each do |json_batch|
        GenerateEntriesWorker.perform_async(file_upload.id, json_batch)
      end
    end
  end
end
