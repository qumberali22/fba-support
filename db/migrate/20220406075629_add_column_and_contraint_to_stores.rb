class AddColumnAndContraintToStores < ActiveRecord::Migration[5.0]
  def change
    add_column :stores, :region, :string
    add_column :stores, :platform_type, :string
    remove_column :stores, :aws_region
    add_index :stores, [:user_id, :region, :platform_type], unique: true
  end
end
