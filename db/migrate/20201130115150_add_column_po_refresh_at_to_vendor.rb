class AddColumnPoRefreshAtToVendor < ActiveRecord::Migration[5.0]
  def up
    add_column :vendors, :po_refresh_at, :datetime
  end

  def down
    remove_column :vendors, :po_refresh_at
  end
end
