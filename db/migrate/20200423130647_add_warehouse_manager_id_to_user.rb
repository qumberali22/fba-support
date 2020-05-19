class AddWarehouseManagerIdToUser < ActiveRecord::Migration[5.0]
  def change
    add_column :users, :warehouse_manager_id, :integer
  end
end
