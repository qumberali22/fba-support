class CreateWalmartProducts < ActiveRecord::Migration[5.0]
  def change
    create_table :walmart_products do |t|
      t.string :upc
      t.string :item_id
      t.string :description
      t.float :price
      t.integer :offer_count
      t.string :currency
      t.string :brand
      t.text :categories
      t.float :length
      t.float :width
      t.float :height
      t.float :weight
      t.timestamps
    end
  end
end
