class AddMixLabelCountToInboundShipment < ActiveRecord::Migration[5.0]
  def change
    add_column :inbound_shipments, :mix_label_count, :integer, default: 0
  end
end
