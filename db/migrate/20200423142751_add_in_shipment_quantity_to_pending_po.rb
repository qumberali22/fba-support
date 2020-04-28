class AddInShipmentQuantityToPendingPo < ActiveRecord::Migration[5.0]
  def up
    add_column :pending_pos, :in_shipment_quantity, :integer, default: 0
  end

  def down
    remove_column :pending_pos, :in_shipment_quantity
  end
end
