class AddStripeIdToStorageInvoice < ActiveRecord::Migration[5.0]
  def change
    add_column :storage_invoices, :stripe_charge_id, :string
  end
end
