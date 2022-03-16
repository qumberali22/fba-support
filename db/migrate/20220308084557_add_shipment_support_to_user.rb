class AddShipmentSupportToUser < ActiveRecord::Migration[5.0]
  def change
    add_column :users, :master_shipment_enabled, :boolean, default: false
  end
end
