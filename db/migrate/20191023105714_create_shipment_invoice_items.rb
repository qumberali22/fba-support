class CreateShipmentInvoiceItems < ActiveRecord::Migration[5.0]
  def change
    create_table :shipment_invoice_items do |t|
      t.string    :title
      t.string    :vendor_sku
      t.string    :upc
      t.integer   :quantity, default: 0
      t.integer   :quantity_in_case, default: 0
      t.float     :cost, default: 0.0
      t.float     :total_price, default: 0.0
      t.boolean   :include_cost, default: true
      t.integer   :pack_quantity, default: 0
      t.integer   :shipment_invoice_id
      t.timestamps
    end
  end
end
