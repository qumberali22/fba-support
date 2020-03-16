class CreateOutboundShipmemtPackages < ActiveRecord::Migration[5.0]
  def change
    create_table :outbound_shipmemt_packages do |t|
      t.belongs_to :outbound_shipment
      t.belongs_to :package
      t.timestamps
    end
  end
end
