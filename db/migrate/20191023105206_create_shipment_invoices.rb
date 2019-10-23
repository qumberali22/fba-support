class CreateShipmentInvoices < ActiveRecord::Migration[5.0]
  def change
    create_table :shipment_invoices do |t|
      t.string    :name
      t.string    :shipment_id
      t.string    :fulfillment_center_id
      t.string    :ship_to
      t.string    :bill_to
      t.float     :new_boxes, default: 0.0
      t.float     :pallete_labels, default: 0.0
      t.float     :pallets, default: 0.0
      t.float     :box_labels, default: 0.0
      t.float     :mix_2d_labels, default: 0.0
      t.integer   :sold_as_set_count, default: 0
      t.float     :discount, default: 0.0
      t.float     :tax_rate, default: 0.0
      t.float     :shipping_handling_fee, default: 0.0
      t.integer   :inbound_shipment_id
      t.timestamps
    end
  end
end
