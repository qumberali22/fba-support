class AddYearToRemovalInvoice < ActiveRecord::Migration[5.0]
  def change
    add_column :removal_invoices, :year, :string
  end
end
