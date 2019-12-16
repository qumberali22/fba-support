class CreateSupplyDetails < ActiveRecord::Migration[5.0]
  def change
    create_table :supply_details do |t|
      t.string      :asin
      t.string      :latest_available_to_pick_timepoint_type
      t.datetime    :latest_available_to_pick_date_time
      t.string      :earliest_available_to_pick_timepoint_type
      t.datetime    :earliest_available_to_pick_date_time
      t.float       :latest_available_to_pick_currency_amount
      t.float       :earliest_available_to_pick_currency_amount
      t.string      :supply_type
      t.integer     :quantity
      t.belongs_to  :inventory_supply_list
      t.timestamps
    end
  end
end
