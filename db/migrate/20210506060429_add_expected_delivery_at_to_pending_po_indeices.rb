class AddExpectedDeliveryAtToPendingPoIndeices < ActiveRecord::Migration[5.0]
  def up
    add_column :pending_po_indices, :expected_delivery_at, :datetime
  end

  def down
    remove_column :pending_po_indices, :expected_delivery_at
  end
end
