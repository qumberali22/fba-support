class AddAmazonAvailabilityToVendorAsin < ActiveRecord::Migration[5.0]
  def change
    add_column :vendorasins, :availability_amazon, :string, default: '', limit: 25
  end
end
