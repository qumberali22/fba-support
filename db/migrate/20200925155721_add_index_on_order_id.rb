class AddIndexOnOrderId < ActiveRecord::Migration[5.0]
  def up
    add_index :pending_po_indices, :order_id
  end

  def down
    remove_index :pending_po_indices, :order_id
  end
end
