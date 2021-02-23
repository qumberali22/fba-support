class AddColumnsInMwsOrderItems < ActiveRecord::Migration[5.0]
  def up
    add_column :mws_order_items, :credit_card, :string
    add_column :mws_order_items, :user_status, :string
  end

  def down
    remove_column :mws_order_items, :credit_card
    add_column :mws_order_items, :user_status
  end
end
