class CreateInvoiceReferences < ActiveRecord::Migration[5.0]
  def change
    create_table :invoice_references do |t|

      t.integer   :invoiceable_id
      t.string    :invoiceable_type
      t.float     :amount_due, default: 0.0
      t.float     :amount_paid, default: 0.0
      t.float     :tax, default: 0.0
      t.float     :invoice_name
      t.datetime  :paid_at

      t.index :invoiceable_id
      t.index :invoiceable_type
      t.index :invoice_name
      t.timestamps

      t.timestamps
    end
  end
end
