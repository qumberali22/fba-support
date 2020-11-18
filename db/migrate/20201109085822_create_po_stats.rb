class CreatePoStats < ActiveRecord::Migration[5.0]
  def change
    create_table :po_stats do |t|
      t.integer :order_quantity
      t.float   :order_cost
      t.integer :quantity_on_invoice
      t.float   :cost_on_invoice
      t.integer :warehouse_received_quantity
      t.float   :warehouse_received_cost
      t.integer :shipped_to_amz_quantity
      t.integer :amz_received_quantity
      t.float   :amz_received_cost
      t.integer :reimbursed_quantity
      t.float   :reimbursed_cost

      t.references :user, index: true
      t.timestamps
    end
  end
end
