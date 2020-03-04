class FinalizeFileUploadsService

  def initialize()
    file_limit = Sidekiq::Queue['file_uploads'].process_limit || 20
    @files = []
    FileUpload.processable.finalizeable.order(last_file_finalize_processed_at: :asc).each do |current_file|
      current_statuses = current_file.entries.map(&:service_status).uniq
      if current_statuses.count == 1 and current_statuses == [8]
        current_file.update(status: "finalizing")
        @files << current_file
        break if @files.count >= file_limit
      end
    end

    return if @files.blank?
  end

  def start
    return if @files.blank?
    @files.each do |file_upload|
      FinalizeFileWorker.perform_async(file_upload.id)
    end
  end

  # FOR FUTURE REFERENCE
  
  def already_in_worker file_id
    already_processing = false
    Sidekiq::Workers.new.each do |worker|
      worker[2]["queue"] == "file_uploads" and worker[2]["payload"]["args"].include?(file_id)
      already_processing = true
    end
    return already_processing
  end

  def already_in_enqueued file_id
    already_in_enqueued = false
    Sidekiq::Queue.new("file_uploads").each do |worker|
      if worker["queue"] == "file_uploads" and worker["args"].include?(file_id)
        already_in_enqueued = true
      end
    end
    return already_in_enqueued
  end
end
