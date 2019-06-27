class AddShipToAddressToInboundShipPlan < ActiveRecord::Migration[5.0]
  def change
    add_column :inbound_shipplans, :ship_to_city, :string
    add_column :inbound_shipplans, :ship_to_postal_code, :string
    add_column :inbound_shipplans, :ship_to_name, :string
    add_column :inbound_shipplans, :ship_to_address1, :string
    add_column :inbound_shipplans, :ship_to_address2, :string
    add_column :inbound_shipplans, :ship_to_state, :string
  end
end
