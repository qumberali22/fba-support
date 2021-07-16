class AddWithNewQbAccountToUsers < ActiveRecord::Migration[5.0]
  def up
    add_column :users, :with_new_qb_account, :boolean, default: true
  end

  def down
    remove_column :users, :with_new_qb_account
  end
end
