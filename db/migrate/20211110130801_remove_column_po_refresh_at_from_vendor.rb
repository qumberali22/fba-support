class RemoveColumnPoRefreshAtFromVendor < ActiveRecord::Migration[5.0]
  def up
    remove_column :vendors, :po_refresh_at
  end

  def down
    add_column :vendors, :po_refresh_at, :datetime
  end
end
