class AddPreSkuToVendoritem < ActiveRecord::Migration[5.0]
  def change
    add_column :vendoritems, :pre_defined_sku, :string
  end
end
