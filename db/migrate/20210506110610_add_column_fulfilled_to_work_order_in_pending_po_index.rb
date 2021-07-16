class AddColumnFulfilledToWorkOrderInPendingPoIndex < ActiveRecord::Migration[5.0]
  def up
    add_column :pending_po_indices, :fulfilled_to_work_order, :boolean
  end

  def down
    remove_column :pending_po_indices, :fulfilled_to_work_order
  end
end
