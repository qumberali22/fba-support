class FinalizeFileWorker
  include Sidekiq::Worker
  include Sidekiq::Status::Worker

  sidekiq_options :retry => false, :backtrace => true, :queue => :file_uploads
  def perform(file_id)
    file = FileUpload.find_by(id: file_id)
    retry_count = 0
    begin
      file.entries.where(service_status: 8).where.not(status: "error").update_all(status: "processed")
      file.generate_vendor_items
    rescue => e
      retry_count += 1
      if retry_count > 3
        ExceptionNotifier.notify_exception(
          e,
          data: { file_upload_id: file.id}
        )
        file.update(status: "errored", error_message: e.message.first(200))
      else
        retry
      end
    end
    file.update(last_file_finalize_processed_at: Time.now)
  end
end
