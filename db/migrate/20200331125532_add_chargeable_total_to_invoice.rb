class AddChargeableTotalToInvoice < ActiveRecord::Migration[5.0]
  def change
    add_column :shipment_invoices, :chargeable_total, :float
    add_column :removal_invoices, :chargeable_total, :float
    add_column :storage_invoices, :chargeable_total, :float
  end
end
