class ParseDataFromAmazonService
  def initialize entries
    @entries = entries
  end

  def parse_data_set
    data_set = []
    data_to_be_requested = @entries.group_by(&:id_type)
    data_to_be_requested.keys.each do |data_type|
      asins = data_to_be_requested[data_type]
      data_set << FetchDataFromAmazonService.new(data_type, asins.map(&:id_value)).get_data_from_services
    end
    SaveDataSetForEntriesService.new(data_set).map_data
    @entries.where.not(status: "error").update_all(status: "processed")
  end
end
