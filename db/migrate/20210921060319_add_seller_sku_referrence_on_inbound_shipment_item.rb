class AddSellerSkuReferrenceOnInboundShipmentItem < ActiveRecord::Migration[5.0]
  def up
    add_reference :inbound_shipment_items, :seller_sku, index: true, limit: 8
  end

  def down
    remove_reference :inbound_shipment_items, :seller_sku
  end
end
