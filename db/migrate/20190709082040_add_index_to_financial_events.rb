class AddIndexToFinancialEvents < ActiveRecord::Migration[5.0]
  def change
    add_index :financial_events, :seller_sku_id
  end
end
