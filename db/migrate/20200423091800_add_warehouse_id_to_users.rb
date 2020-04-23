class AddWarehouseIdToUsers < ActiveRecord::Migration[5.0]
  def change
    add_column :users, :warehouse_id, :integer
    add_column :outbound_shipments, :user_id, :integer
  end
end
