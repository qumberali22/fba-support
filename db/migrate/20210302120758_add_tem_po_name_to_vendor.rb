class AddTemPoNameToVendor < ActiveRecord::Migration[5.0]
  def up
    add_column :vendors, :po_name, :string
  end

  def down
    remove_column :vendors, :po_name
  end
end
