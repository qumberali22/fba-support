class AddAccountStatusInVendor < ActiveRecord::Migration[5.0]
  def up
    add_column :vendors, :account_status, :string
  end

  def down
    remove_column :vendors, :account_status
  end
end
