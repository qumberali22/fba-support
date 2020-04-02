class CreateShipmentLocations < ActiveRecord::Migration[5.0]
  def change
    create_table :shipment_locations do |t|
      t.string :name
      t.integer :location_number
      t.belongs_to :inbound_shipment
      t.timestamps
    end
  end
end
