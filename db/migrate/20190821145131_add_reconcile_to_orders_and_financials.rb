class AddReconcileToOrdersAndFinancials < ActiveRecord::Migration[5.0]
  def change
    add_column :mws_orders, :reconcile_status, :string, default: "pending"
    add_column :financial_events, :reconcile_status, :string, default: "pending"
  end
end
