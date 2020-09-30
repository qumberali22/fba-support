class AddCreditAmountToUsers < ActiveRecord::Migration[5.0]
  def up
    add_column :users, :credit_amount, :float
  end

  def down
    remove_column :users, :credit_amount
  end
end
