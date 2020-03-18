class AddLabelIndexToWorkOrders < ActiveRecord::Migration[5.0]
  def up
    add_column :outbound_shipments, :label_index, :integer
    add_column :inbound_shipments, :sid_label_count, :integer, default: 0
  end

  def down
    remove_column :outbound_shipments, :label_index
    remove_column :inbound_shipments, :sid_label_count
  end
end
