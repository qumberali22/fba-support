class AddColumnsInVendor < ActiveRecord::Migration[5.0]
  def up
    add_column :vendors, :po_order_skus_info, :integer
    add_column :vendors, :auto_po_order_skus_info, :integer
    add_column :vendors, :po_order_qty_info, :integer
    add_column :vendors, :auto_po_order_qty_info, :integer
    add_column :vendors, :po_order_costs_info, :float
    add_column :vendors, :auto_po_order_costs_info, :float
    add_column :vendors, :po_order_profit_info, :float
    add_column :vendors, :auto_po_order_profit_info, :float
  end

  def down
    remove_column :vendors, :po_order_skus_info
    remove_column :vendors, :auto_po_order_skus_info
    remove_column :vendors, :auto_po_order_qty_info
    remove_column :vendors, :auto_po_order_qty_info
    remove_column :vendors, :po_order_costs_info
    remove_column :vendors, :auto_po_order_costs_info
    remove_column :vendors, :po_order_profit_info
    remove_column :vendors, :auto_po_order_profit_info
  end
end
