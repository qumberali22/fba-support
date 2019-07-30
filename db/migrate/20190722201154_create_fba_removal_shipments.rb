class CreateFbaRemovalShipments < ActiveRecord::Migration[5.0]
  def change
    create_table :fba_removal_shipments do |t|
      t.datetime :request_date, default: nil
      t.string  :order_id, limit: 120
      t.datetime  :shipment_date, default: nil
      t.string  :disposition, limit: 20
      t.integer :shipped_quantity, default: 0 
      t.string  :carrier, limit: 20
      t.string  :tracking_number, limit: 100
      
      t.references   :seller_sku, index: true
      t.references   :user, index: true
      t.timestamps
    end

    add_index :fba_removal_shipments, [:seller_sku_id, :order_id, :tracking_number], unique: true, name: 'unique_index'
  end
end
