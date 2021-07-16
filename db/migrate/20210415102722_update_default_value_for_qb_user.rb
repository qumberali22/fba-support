class UpdateDefaultValueForQbUser < ActiveRecord::Migration[5.0]
  def up
    change_column :users, :with_new_qb_account, :boolean, default: false
  end

  def down
    change_column :users, :with_new_qb_account, :boolean, default: true
  end
end
