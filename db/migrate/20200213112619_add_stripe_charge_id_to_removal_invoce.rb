class AddStripeChargeIdToRemovalInvoce < ActiveRecord::Migration[5.0]
  def change
    add_column :removal_invoices, :stripe_charge_id, :string
  end
end
