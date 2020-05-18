class AddOwnerAddressToAddress < ActiveRecord::Migration[5.0]
  def change
    add_column :addresses, :owner_address, :boolean, default: false
  end
end
