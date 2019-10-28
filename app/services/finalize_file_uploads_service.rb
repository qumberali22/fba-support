class FinalizeFileUploadsService

  def initialize()
    FileUpload.where(output_file_url: nil).each do |current_file|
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
    @file.entries.generate_vendor_items(@file)
  end
end
