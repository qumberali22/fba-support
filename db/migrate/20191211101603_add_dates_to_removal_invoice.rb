class AddDatesToRemovalInvoice < ActiveRecord::Migration[5.0]
  def change
    add_column :removal_invoices, :approval_date, :datetime
    add_column :removal_invoices, :paid_at, :datetime
  end
end
