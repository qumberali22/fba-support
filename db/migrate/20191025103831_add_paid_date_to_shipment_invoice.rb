class AddPaidDateToShipmentInvoice < ActiveRecord::Migration[5.0]
  def change
    add_column :shipment_invoices, :paid_date, :datetime
    add_column :shipment_invoices, :shipment_name, :string
  end
end
