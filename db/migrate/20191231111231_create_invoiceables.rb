class CreateInvoiceables < ActiveRecord::Migration[5.0]
  def change
    create_table :invoiceables do |t|
      t.integer   :invoice_id
      t.integer   :invoice_type
      t.float     :amount_due
      t.float     :amount_paid
      t.float     :tax
      t.float     :invoice_name
      t.datetime  :paid_at
      t.timestamps
    end
  end
end
