class AddAffliateToUser < ActiveRecord::Migration[5.0]
  def change
    add_column :users, :is_affiliate_manager, :boolean, default: false
  end
end
