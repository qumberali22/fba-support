class AddShippedDateToMwsOrders < ActiveRecord::Migration[5.0]
  def up
    add_column :mws_orders, :shipped_date, :datetime
  end

  def down
    remove_column :mws_orders, :shipped_date
  end
end
