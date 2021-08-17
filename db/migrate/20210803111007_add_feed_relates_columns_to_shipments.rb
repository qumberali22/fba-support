class AddFeedRelatesColumnsToShipments < ActiveRecord::Migration[5.0]
  def up
    add_column :inbound_shipments, :feed_message, :text
    add_column :inbound_shipments, :feed_status, :string
  end

  def down
    remove_column :inbound_shipments, :feed_message
    remove_column :inbound_shipments, :feed_status
  end
end
