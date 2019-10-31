class CreatePreparationCharges < ActiveRecord::Migration[5.0]
  def change
    create_table :preparation_charges do |t|
      t.string   :charge_type
      t.integer  :units, default: 0
      t.float    :unit_price, default: 0.0
      t.integer  :shipment_invoice_id
      t.timestamps
    end
  end
end
