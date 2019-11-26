class CreateRemovalBoxInvoices < ActiveRecord::Migration[5.0]
  def change
    create_table :removal_box_invoices do |t|
      t.string  :tracking_number
      t.integer :no_of_items
      t.integer :units
      t.float   :box_amount
      t.float   :units_amount
      t.belongs_to :removal_invoice, index: true
      t.timestamps
    end
  end
end
