class AddColumnInPendingPoIndex < ActiveRecord::Migration[5.0]
  def up
    add_column :pending_po_indices, :adjustment_amount, :float
    add_column :pending_po_indices, :adjustment_reason, :text
    add_column :pending_po_indices, :adjustment_date, :datetime
  end

  def down
    remove_column :pending_po_indices, :adjustment_amount
    remove_column :pending_po_indices, :adjustment_reason
    remove_column :pending_po_indices, :adjustment_date
  end
end
