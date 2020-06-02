class AddWarehouseWorkerIdInUsers < ActiveRecord::Migration[5.0]
  def change
    add_column :users, :warehouse_id, :integer
  end
end
