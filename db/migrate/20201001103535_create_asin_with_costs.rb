class CreateAsinWithCosts < ActiveRecord::Migration[5.0]
  def change
    create_table :asin_with_costs do |t|
      t.string      :order_id
      t.belongs_to  :vendorasin
      t.float       :cost
      t.timestamps
    end
  end
end
