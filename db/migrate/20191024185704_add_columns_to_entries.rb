class AddColumnsToEntries < ActiveRecord::Migration[5.0]
  def up
    add_column :entries, :service_status, :string, default: '0'
    add_column :entries, :asin,           :string
  end

  def down
    remove_column :entries, :service_status
    remove_column :entries, :asin
  end
end
