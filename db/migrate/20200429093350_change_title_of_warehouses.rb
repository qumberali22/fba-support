class ChangeTitleOfWarehouses < ActiveRecord::Migration[5.0]
  def change
    remove_column :warehouses, :name, :string
    add_column :warehouses, :title, :string
    add_column :warehouses, :country, :string
  end
end
