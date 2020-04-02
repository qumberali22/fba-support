class CorrectDataTypesForEntries < ActiveRecord::Migration[5.0]
  def up
    change_column :entries, :id_type, :string, limit: 5
    change_column :entries, :id_value, :string, limit: 20
    change_column :entries, :asin, :string, limit: 10
    change_column :entries, :status, :string, limit: 20
    change_column :entries, :vendor_sku, :string, limit: 60
  end

  def down
    change_column :entries, :id_type, :string
    change_column :entries, :id_value, :string
    change_column :entries, :asin, :string
    change_column :entries, :status, :string
    change_column :entries, :vendor_sku, :string
  end
end
