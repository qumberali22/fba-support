class AddBolDateToStorageInvoice < ActiveRecord::Migration[5.0]
  def up
    add_column :shipment_invoices, :bol_date, :date
  end

  def down
    remove_column :shipment_invoices, :bol_date
  end
end
