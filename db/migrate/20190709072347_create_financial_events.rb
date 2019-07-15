class CreateFinancialEvents < ActiveRecord::Migration[5.0]
  def change
    create_table :financial_events do |t|
      t.string    :amazon_order_id
      t.string    :amount_type
      t.datetime  :posted_date
      t.integer   :seller_sku_id
      t.string    :transaction_type
      t.string    :quantity
      t.float     :amount
      t.string    :currency_code

      t.timestamps
    end
  end
end
