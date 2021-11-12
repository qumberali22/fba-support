class ChangeColumnTypeoOfTrackingNumber < ActiveRecord::Migration[5.0]
  def up
    remove_index :pending_po_indices, :tracking_number
    change_column :pending_po_indices, :tracking_number, :text
  end

  def down
    add_index :pending_po_indices, :tracking_number
    change_column :pending_po_indices, :tracking_number, :string
  end
end
