class AddIndexesOnFinancialTables < ActiveRecord::Migration[5.0]
  def up
    add_index :financial_events, [:amazon_order_id, :amount_type, :posted_date, :seller_sku_id, :transaction_type, :user_id], name: :unique_record, unique: true
  end

  def down
    remove_index :financial_events, [:amazon_order_id, :amount_type, :posted_date, :seller_sku_id, :transaction_type, :user_id]
  end
end
