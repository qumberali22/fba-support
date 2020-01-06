class CreateStorageInvoiceLineItems < ActiveRecord::Migration[5.0]
  def change
    create_table :storage_invoice_line_items do |t|
      t.references :location, foreign_key: true
      t.references :storage_invoice, foreign_key: true
      t.string :month
      t.string :year
      t.timestamps
    end
  end
end
