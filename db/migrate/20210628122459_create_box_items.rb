class CreateBoxItems < ActiveRecord::Migration[5.0]
  def change
    create_table :box_items do |t|
      t.belongs_to  :s_box
      t.belongs_to  :inbound_shipment_item
      t.integer     :quantity
      t.integer     :inbound_shipment_id
      t.timestamps
    end
  end
end
