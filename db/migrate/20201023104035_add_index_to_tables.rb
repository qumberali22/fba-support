class AddIndexToTables < ActiveRecord::Migration[5.0]
  def up
    add_index :financial_events, :amazon_order_id
    add_index :financial_events, :posted_date
    add_index :financial_events, :amount_type
    add_index :financial_events, :transaction_type
  end

  def down
    remove_index :financial_events, :amazon_order_id
    remove_index :financial_events, :posted_date
    remove_index :financial_events, :amount_type
    remove_index :financial_events, :transaction_type
  end
end
