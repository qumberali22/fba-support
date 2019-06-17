class AddBbpSellerToAsin < ActiveRecord::Migration[5.0]
  def change
    add_column :vendorasins, :bbp_seller, :string
  end
end
