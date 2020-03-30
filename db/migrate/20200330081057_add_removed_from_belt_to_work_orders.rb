class AddRemovedFromBeltToWorkOrders < ActiveRecord::Migration[5.0]
  def up
    add_column :outbound_shipments, :removed_from_belt, :integer, default: 0
    add_column :outbound_shipments, :removal_label_status, :string
  end

  def down
    remove_column :outbound_shipments, :removed_from_belt
    remove_column :outbound_shipments, :removal_label_status
  end
end
