class AddUserIdToFinancialEvents < ActiveRecord::Migration[5.0]
  def change
    add_column :financial_events, :user_id, :integer
    add_index :financial_events, :user_id
  end
end
