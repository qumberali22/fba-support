class AddRefferalIdInUser < ActiveRecord::Migration[5.0]
  def up
    add_column :users, :referral_code, :string
    add_column :users, :referral_id, :integer
    add_index :users, :referral_id
  end

  def down
    remove_column :users, :referral_code
    remove_column :users, :referral_id
    remove_index :users, :referral_id
  end
end
