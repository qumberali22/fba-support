class AddCaseQuantityToVendorItems < ActiveRecord::Migration[5.0]
  def change
    add_column :vendoritems, :case_quantity, :integer, default: 0
    add_index :vendoritems, :case_quantity
  end
end
