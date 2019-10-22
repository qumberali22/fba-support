class AddIncludeCostToInboundShipmentItem < ActiveRecord::Migration[5.0]
  def change
    add_column :inbound_shipment_items, :include_cost, :boolean, default: true
    add_column :inbound_shipment_items, :pack_count, :integer, default: 0
  end
end
