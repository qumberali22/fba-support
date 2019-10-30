class AddIndexToEntries < ActiveRecord::Migration[5.0]
  def change
    add_index :entries, [:id_type, :id_value], unique: true
  end
end
