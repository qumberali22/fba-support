class AddColumnIndexesToEntries < ActiveRecord::Migration[5.0]
  def change
    add_index :entries, :id_type
    add_index :entries, :id_value
  end
end
