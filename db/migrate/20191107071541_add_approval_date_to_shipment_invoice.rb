class AddApprovalDateToShipmentInvoice < ActiveRecord::Migration[5.0]
  def up
    add_column :shipment_invoices, :approval_date, :datetime
  end

  def down
    remove_column :shipment_invoices, :approval_date
  end
end
