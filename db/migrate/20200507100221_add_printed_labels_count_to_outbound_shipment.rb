class AddPrintedLabelsCountToOutboundShipment < ActiveRecord::Migration[5.0]
  def up
    add_column :outbound_shipments, :printed_labels_count, :integer, default: 0
  end

  def down
    remove_column :outbound_shipments, :printed_labels_count
  end
end
