class AddColumnCostInWalmartProducts < ActiveRecord::Migration[5.0]
  def up
    add_column :walmart_products, :cost, :float
  end

  def down
    remove_column :walmart_products, :cost
  end

end
