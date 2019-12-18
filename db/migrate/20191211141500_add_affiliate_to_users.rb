class AddAffiliateToUsers < ActiveRecord::Migration[5.0]
  def change
    add_column :users, :affiliate_manager_id, :integer
    add_index :users, :affiliate_manager_id
  end
end
