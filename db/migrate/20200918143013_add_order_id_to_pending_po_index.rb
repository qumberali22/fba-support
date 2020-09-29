class AddOrderIdToPendingPoIndex < ActiveRecord::Migration[5.0]
  def up
    add_column :pending_po_indices, :order_id, :string
  end

  def down
    remove_column :pending_po_indices, :order_id
  end
end
