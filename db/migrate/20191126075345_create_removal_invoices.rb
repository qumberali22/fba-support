class CreateRemovalInvoices < ActiveRecord::Migration[5.0]
  def change
    create_table :removal_invoices do |t|
      t.string :name
      t.belongs_to :user, index: true
      t.string :status
      t.string :month
      t.timestamps
    end
  end
end
