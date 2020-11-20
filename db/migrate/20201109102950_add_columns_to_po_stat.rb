class AddColumnsToPoStat < ActiveRecord::Migration[5.0]
  def up
    add_column :po_stats, :shipped_to_amz_cost, :float
    add_column :po_stats, :warehouse_pending_quantity, :integer
    add_column :po_stats, :warehouse_pending_cost, :float

  end

  def down
    remove_column :po_stats, :shipped_to_amz_cost
    remove_column :po_stats, :warehouse_pending_quantity
    remove_column :po_stats, :warehouse_pending_cost
  end
end
