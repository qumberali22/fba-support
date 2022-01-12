class AddLastRefreshedAtInVendor < ActiveRecord::Migration[5.0]
  def change
    add_column :vendors, :last_refreshed_at, :datetime
  end
end
