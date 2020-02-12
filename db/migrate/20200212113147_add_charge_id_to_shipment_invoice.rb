class AddChargeIdToShipmentInvoice < ActiveRecord::Migration[5.0]
  def change
    add_column :shipment_invoices, :stripe_charge_id, :string
  end
end
