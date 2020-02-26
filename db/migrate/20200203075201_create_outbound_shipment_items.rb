class CreateOutboundShipmentItems < ActiveRecord::Migration[5.0]
  def change
    create_table :outbound_shipment_items do |t|
      t.belongs_to :outbound_shipment, index: true
      t.belongs_to :inbound_shipment_item, index: true
      t.integer :in_shipment_quantity
      t.timestamps
    end
  end
end
