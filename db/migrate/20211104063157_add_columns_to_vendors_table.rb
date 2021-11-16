class AddColumnsToVendorsTable < ActiveRecord::Migration[5.0]
  def change
    change_table :vendors do |t|
      t.integer :leadtime_min
      t.integer :leadtime_max
      t.string :vendor_note
      t.string :amazon_category
    end
  end
end
