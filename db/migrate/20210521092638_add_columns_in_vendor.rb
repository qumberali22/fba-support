class AddColumnsInVendor < ActiveRecord::Migration[5.0]
  def up
    add_column :vendors, :po_order_skus, :integer
    add_column :vendors, :auto_po_order_skus, :integer
    add_column :vendors, :po_order_qty, :integer
    add_column :vendors, :auto_po_order_qty, :integer
    add_column :vendors, :po_order_costs, :float
    add_column :vendors, :auto_po_order_costs, :float
    add_column :vendors, :po_order_profit, :float
    add_column :vendors, :auto_po_order_profit, :float
  end

  def down
    remove_column :vendors, :po_order_skus
    remove_column :vendors, :auto_po_order_skus
    remove_column :vendors, :po_order_qty
    remove_column :vendors, :auto_po_order_qty
    remove_column :vendors, :po_order_costs
    remove_column :vendors, :auto_po_order_costs
    remove_column :vendors, :po_order_profitd
    remove_column :vendors, :auto_po_order_profit
  end
end
