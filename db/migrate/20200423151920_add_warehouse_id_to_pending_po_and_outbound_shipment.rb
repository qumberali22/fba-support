class AddWarehouseIdToPendingPoAndOutboundShipment < ActiveRecord::Migration[5.0]
  def change
    add_column :pending_po_indices, :warehouse_id, :integer
  end
end
