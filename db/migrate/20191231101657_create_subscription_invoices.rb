class CreateSubscriptionInvoices < ActiveRecord::Migration[5.0]
  def change
    create_table :subscription_invoices do |t|
      t.string      :invoice_name
      t.string      :description
      t.string      :stripe_id
      t.integer     :user_id
      t.float       :amount_due
      t.float       :amount_paid
      t.string      :invoice_type
      t.datetime    :invoice_from
      t.datetime    :invoice_to
      t.string      :status

      t.index       :invoice_name
      t.index       :user_id
      t.index       :status
      t.index       :stripe_id, unique: true
      t.timestamps
    end
  end
end
