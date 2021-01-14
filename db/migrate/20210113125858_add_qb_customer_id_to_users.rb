class AddQbCustomerIdToUsers < ActiveRecord::Migration[5.0]
  def up
    add_column :users, :qb_customer_id, :string
    add_column :users, :default_card_id, :string
  end

  def down
    remove_column :users, :qb_customer_id
    remove_column :users, :default_card_id
  end
end
