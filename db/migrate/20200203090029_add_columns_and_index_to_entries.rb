class AddColumnsAndIndexToEntries < ActiveRecord::Migration[5.0]
  def up
    unless column_exists? :entries, :file_upload_id
      add_column :entries, :file_upload_id, :integer
    end
    unless column_exists? :entries, :cost
      add_column :entries, :cost, :float
    end
    unless column_exists? :entries, :pack_count
      add_column :entries, :pack_count, :integer
    end
    unless column_exists? :entries, :case_quantity
      add_column :entries, :case_quantity, :integer
    end
    unless column_exists? :entries, :vendor_sku
      add_column :entries, :vendor_sku, :string
    end
    unless column_exists? :entries, :item_description
      add_column :entries, :item_description, :string
    end
    add_index :entries, [:file_upload_id, :id_type, :id_value], unique: true unless index_exists?(:entries, [:id_type, :id_value])
    add_index :entries, :file_upload_id  unless index_exists?(:entries, [:file_upload_id])
  end

  def down
    if column_exists? :entries, :file_upload_id
      remove_column :entries, :file_upload_id
    end
    if column_exists? :entries, :cost
      remove_column :entries, :cost
    end
    if column_exists? :entries, :pack_count
      remove_column :entries, :pack_count
    end
    if column_exists? :entries, :case_quantity
      remove_column :entries, :case_quantity
    end
    if column_exists? :entries, :vendor_sku
      remove_column :entries, :vendor_sku
    end
    if column_exists? :entries, :item_description
      remove_column :entries, :item_description
    end
    if ActiveRecord::Base.connection.index_exists?(:entries,  [:id_type, :id_value])
      remove_index  :entries, name: "index_entries_on_file_upload_id_and_id_type_and_id_value"
    end
    if ActiveRecord::Base.connection.index_exists?(:entries,  [:file_upload_id])
      remove_index  :entries, name: "index_entries_on_file_upload_id"
    end
  end
end
