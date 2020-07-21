class AddPendingPoIdToLocationItem < ActiveRecord::Migration[5.0]
  def up
    add_column :location_items, :pending_po_id, :integer
  end

  def down
    remove_column :location_items, :pending_po_id
  end
end
