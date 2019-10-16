class AddIsbnToVendorAsin < ActiveRecord::Migration[5.0]
  def change
    add_column :vendorasins, :isbn, :string
    add_index :vendorasins, :isbn
  end
end
