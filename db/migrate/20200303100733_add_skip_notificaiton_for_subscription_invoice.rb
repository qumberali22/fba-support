class AddSkipNotificaitonForSubscriptionInvoice < ActiveRecord::Migration[5.0]
  def change
    add_column :subscription_invoices, :skip_failure_notification, :boolean, default: false
  end
end
