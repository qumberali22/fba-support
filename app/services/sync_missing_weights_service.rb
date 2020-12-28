class SyncMissingWeightsService

  def initialize(inbound_shipment)
    @inbound_shipment = inbound_shipment
  end

  def sync_weights
    asin_list = @inbound_shipment.inbound_shipment_items.map{ |inbound_shipment_item| inbound_shipment_item.asin }.uniq
    user = @inbound_shipment.user
    data_set = FetchMatchingProductDataService.new(user, "ASIN", asin_list, true).get_data
    SaveDataSetForEntriesService.new({"FetchMatchingProductDataService" => data_set.flatten}).map_data
  end

end


