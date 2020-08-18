class AddGeneraredByToInboundShipment < ActiveRecord::Migration[5.0]
  def change
    add_column :inbound_shipments, :generated_by_id, :integer
  end
end
