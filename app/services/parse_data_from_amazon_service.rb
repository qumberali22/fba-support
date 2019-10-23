class ParseDataFromAmazonService
  def initialize file_upload
    @file_upload = file_upload
    @entries = @file_upload.entries.processing
  end

  def parse_data_set
    data_set = []
    data_to_be_requested = @entries.group_by(&:id_type)
    puts "START TIME OF SERVICES #{Time.now}"
    data_to_be_requested.keys.each do |data_type|
      data_to_be_processed = data_to_be_requested[data_type]
      valid_entries = data_to_be_processed.map(&:id_value).reject { |c| c.empty? || c.nil? }
      data_set << FetchDataFromAmazonService.new(@file_upload, data_type, valid_entries).get_data_from_services([FetchLowestPriceListingService, FetchCompetitivePricingDataService])
    end
    SaveDataSetForEntriesService.new(data_set).map_data
    asins = data_set.map{|elem| elem[:asins_list]}.flatten
    if asins.present?
      FetchDataFromAmazonService.new(@file_upload, "ASIN", asins).get_data_from_services([FetchFeeEstimateService])
      # thread_size = asins.count < 80 ? asins.count : 80
      # AmazonProductDetail.new(asins, thread_size, true).start
      # JungleScoutEstSale.new(asins, thread_size, true).start
    end

    @entries.where.not(status: "error").update_all(status: "processed")
    {status: "Processed", items_processed: @file_upload.entries.count, items_successful: @file_upload.entries.processed.count, items_with_error: @file_upload.entries.errored.count}
  end
end
