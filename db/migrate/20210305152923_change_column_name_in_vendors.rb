class ChangeColumnNameInVendors < ActiveRecord::Migration[5.0]
  def up
    rename_column :vendors, :po_name, :file_as_po_name
  end

  def down
    rename_column :vendors, :file_as_po_name, :po_name
  end
end
