class AddUserStatusAndErrorMessageInStores < ActiveRecord::Migration[5.0]
  def change
    add_column :stores, :user_status, :string, default: "active"
    add_column :stores, :error_message, :string
  end
end
