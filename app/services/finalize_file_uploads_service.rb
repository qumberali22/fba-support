class FinalizeFileUploadsService

  def initialize()
    FileUpload.where(output_file_url: nil).order(last_file_finalize_processed_at: :asc).first.each do |current_file|
      current_statuses = current_file.entries.map(&:service_status).uniq
      if current_statuses.count == 1 and current_statuses == ["6"]
        @file = current_file
        break
      end
    end
    return unless @file
  end

  def start
    return if @file.blank?
    begin
      @file.entries.where(service_status: "6").where.not(status: "error").update_all(status: "processed")
      @file.entries.generate_vendor_items(@file)
    rescue => e
      ExceptionNotifier.notify_exception(
        e,
        data: { file_upload_id: @file.id}
      )
    end
    @file.update(last_file_finalize_processed_at: Time.now)
  end
end
