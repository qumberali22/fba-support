class AddArchivedToShipmentInvoices < ActiveRecord::Migration[5.0]
  def change
    add_column :shipment_invoices, :archived, :boolean, default: false
  end
end
