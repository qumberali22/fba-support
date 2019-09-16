class ParseDataFromAmazonService
  def initialize entries
    @entries = entries
  end

  def parse_data_set
    data_set = []
    data_to_be_requested = @entries.group_by(&:id_type)
    data_to_be_requested.keys.each do |data_type|
      data_to_be_processed = data_to_be_requested[data_type]
      data_set << FetchDataFromAmazonService.new(data_type, data_to_be_processed.map(&:id_value).reject { |c| c.empty? || c.nil? }).get_data_from_services
    end
    SaveDataSetForEntriesService.new(data_set).map_data
    @entries.where.not(status: "error").update_all(status: "processed")
    {status: "Processed", items_processed: @entries.count, items_successful: @entries.processed.count, items_with_error: @entries.errored.count}
  end
end
