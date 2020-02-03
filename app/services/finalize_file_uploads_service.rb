class FinalizeFileUploadsService

  def initialize()
    FileUpload.processable.where(output_file_url: nil).where(status: nil).order(last_file_finalize_processed_at: :asc).each do |current_file|
      current_statuses = current_file.entries.map(&:service_status).uniq
      if current_statuses.count == 1 and current_statuses == ["8"]
        @file = current_file
        break
      end
    end
    return unless @file
  end

  def start
    return if @file.blank?
    retry_count = 0
    begin
      @file.entries.where(service_status: "8").where.not(status: "error").in_batches.update_all(status: "processed")
      @file.entries.generate_vendor_items(@file)
    rescue => e
      retry_count += 1
      if retry_count > 3
        ExceptionNotifier.notify_exception(
          e,
          data: { file_upload_id: @file.id}
        )
        @file.update(status: "errored", error_message: e.message.first(200))
      else
        retry
      end
    end
    @file.update(last_file_finalize_processed_at: Time.now)
  end
end
