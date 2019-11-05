class FinalizeFileUploadsService

  def initialize()
    FileUpload.where(output_file_url: nil).each do |current_file|
      current_statuses = current_file.entries.map(&:service_status).uniq
      if current_statuses.count == 1 and current_statuses == ["7"]
        @file = current_file
        break
      end
    end
    return unless @file
  end

  def start
    return if @file.blank?
    @file.entries.where(service_status: "7").where.not(status: "error").update_all(status: "processed")
    @file.entries.generate_vendor_items(@file)
  end
end
