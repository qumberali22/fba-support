class AddChargeColumnsToPendingPoIndices < ActiveRecord::Migration[5.0]
  def up
    add_column :pending_po_indices, :credit_used, :float
    add_column :pending_po_indices, :charged_by_card, :float
    add_column :pending_po_indices, :warehouse_received_amount, :float
  end

  def down
    remove_column :pending_po_indices, :credit_used
    remove_column :pending_po_indices, :charged_by_card
    remove_column :pending_po_indices, :warehouse_received_amount
  end
end
