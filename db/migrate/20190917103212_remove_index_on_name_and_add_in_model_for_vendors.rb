class RemoveIndexOnNameAndAddInModelForVendors < ActiveRecord::Migration[5.0]
  def up
    remove_index "vendors", name: "index_vendors_on_name"
  end

  def down
    add_index :vendors, :name, unique: true
  end
end
