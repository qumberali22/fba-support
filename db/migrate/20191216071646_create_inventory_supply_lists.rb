class CreateInventorySupplyLists < ActiveRecord::Migration[5.0]
  def change
    create_table :inventory_supply_lists do |t|
      t.string    :condition
      t.integer   :total_supply_quantity
      t.string    :earliest_availability_timepoint_type
      t.datetime  :earliest_availability_date_time
      t.float     :earliest_availability_currency_amount
      t.string    :fnsku
      t.integer   :in_stock_supply_quantity
      t.string    :asin
      t.string    :seller_sku
      t.belongs_to  :user
      t.timestamps
    end
  end
end
