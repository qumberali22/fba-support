class AddWarehouseIdToStorageInvoiceTables < ActiveRecord::Migration[5.0]
  def up
    add_column :location_histories, :warehouse_id, :integer
    add_index :location_histories, :warehouse_id
    add_column :storage_invoices, :warehouse_id, :integer
    add_index :storage_invoices, :warehouse_id

  end

  def down
    remove_column :location_histories, :warehouse_id
    remove_index :location_histories, :warehouse_id
    remove_column :storage_invoices, :warehouse_id
    remove_index :storage_invoices, :warehouse_id
  end
end
