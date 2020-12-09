class SyncMissingWeightsService

  def initialize(inbound_shipment)
    @inbound_shipment = inbound_shipment
  end

  def sync_weights
    asins = @inbound_shipment.inbound_shipment_items.map{ |inbound_shipment_item| inbound_shipment_item.asin }
    user = @inbound_shipment.user
    client = user.set_client
  end

end


