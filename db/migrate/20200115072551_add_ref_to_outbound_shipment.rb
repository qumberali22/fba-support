class AddRefToOutboundShipment < ActiveRecord::Migration[5.0]
  def up
    add_reference :outbound_shipments, :vendoritem
  end

  def down
    remove_reference :outbound_shipments, :vendoritem
  end
end
