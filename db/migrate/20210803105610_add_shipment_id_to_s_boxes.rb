class AddShipmentIdToSBoxes < ActiveRecord::Migration[5.0]
  def up
    add_column :s_boxes, :inbound_shipment_id, :integer
  end

  def down
    remove_column :s_boxes, :inbound_shipment_id
  end
end
