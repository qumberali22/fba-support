class AddDeletePlanBySsToInboundShipment < ActiveRecord::Migration[5.0]
  def up
    add_column :inbound_shipments, :delete_plan_by_ss, :boolean, default: false
  end

  def down
    remove_column :inbound_shipments, :delete_plan_by_ss
  end
end
