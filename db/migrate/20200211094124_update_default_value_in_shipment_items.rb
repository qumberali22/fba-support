class UpdateDefaultValueInShipmentItems < ActiveRecord::Migration[5.0]
  def up
    change_column_default :inbound_shipment_items, :quantity_in_case, 1
  end

  def down
    change_column_default :inbound_shipment_items, :quantity_in_case, 0
  end

end
