class AddFlagForInformedServiceInIUser < ActiveRecord::Migration[5.0]
  def up
    add_column :users, :informed_api_key_flag, :boolean, default: false
  end

  def down
    remove_column :users, :informed_api_key_flag
  end
end
