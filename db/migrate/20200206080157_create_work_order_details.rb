class CreateWorkOrderDetails < ActiveRecord::Migration[5.0]
  def change
    create_table :work_order_details do |t|
      t.integer :received_quantity, default: 0
      t.integer :in_shipment_quantity, default: 0
      t.timestamps
    end
  end
end
