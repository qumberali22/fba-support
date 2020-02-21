class ManageIndexOnEntries < ActiveRecord::Migration[5.0]
  def up
    if ActiveRecord::Base.connection.index_exists?(:entries,  [:id_type, :id_value], name: "index_entries_on_id_type_and_id_value")
      remove_index "entries", name: "index_entries_on_id_type_and_id_value"
    end
  end

  def down
    add_index :entries, [:id_type, :id_value], unique: true
  end
end
