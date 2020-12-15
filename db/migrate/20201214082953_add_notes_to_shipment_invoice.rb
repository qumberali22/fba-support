class AddNotesToShipmentInvoice < ActiveRecord::Migration[5.0]
  def up
    add_column :shipment_invoices, :notes, :string
  end

  def down
    remove_column :shipment_invoices, :notes
  end
end
