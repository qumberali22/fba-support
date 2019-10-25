class FinalizeFileUploadsService

  def initialize()
    FileUpload.where(output_file_url: nil).each do |file|
      current_statuses = file.entries.map(&:service_status).uniq
      if current_statuses.count == 1 and current_statuses == ["6"]
        @file = file
        break
      end
    end
    return unless @file
  end

  def start
    return unless @file.blank?
    @file.entries.generate_vendor_items(@file)
  end
end
