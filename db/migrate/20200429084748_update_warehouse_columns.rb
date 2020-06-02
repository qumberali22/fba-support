class UpdateWarehouseColumns < ActiveRecord::Migration[5.0]
  def change
    add_column :warehouses, :user_id, :integer
    add_column :warehouses, :zipcode, :string
    add_column :warehouses, :state_or_province, :string
    add_column :warehouses, :owner_warehouse, :boolean, default: false

    remove_column :users, :warehouse_id, :integer
    remove_column :warehouses, :postal_code, :string
    remove_column :warehouses, :state, :string
  end
end
