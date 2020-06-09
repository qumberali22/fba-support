class AddUserToShipmentLocation < ActiveRecord::Migration[5.0]
  def up
    add_reference :shipment_locations, :user, index: true
  end

  def down
    remove_reference :shipment_locations, :user, index: true
  end
end
