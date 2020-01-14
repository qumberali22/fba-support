class CreateStorageInvoices < ActiveRecord::Migration[5.0]
  def change
    create_table :storage_invoices do |t|
      t.string :name
      t.belongs_to :user, index: true
      t.string :status
      t.string :month
      t.string :year
      t.datetime :approval_date
      t.datetime :paid_at

      t.timestamps
    end
  end
end
