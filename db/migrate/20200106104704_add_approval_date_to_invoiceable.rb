class AddApprovalDateToInvoiceable < ActiveRecord::Migration[5.0]
  def change
    add_column :invoice_references, :approved_at, :datetime
  end
end
