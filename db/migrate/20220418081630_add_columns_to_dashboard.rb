class AddColumnsToDashboard < ActiveRecord::Migration[5.0]
  def change
    add_column :dashboards, :at_vendor, :integer
    add_column :dashboards, :in_transit_to_3pl, :integer
    add_column :dashboards, :at_3pl_arrived, :integer
    add_column :dashboards, :at_3pl_working, :integer
    add_column :dashboards, :shipped_summary, :integer
    add_column :dashboards, :warehouse_id, :integer
    add_column :dashboards, :arriving_cost, :float
    add_column :dashboards, :received_cost, :float
    add_column :dashboards, :shipped_cost, :float
    add_column :dashboards, :in_progress_cost, :float
    add_index :dashboards, [:dashboard_date, :user_id, :warehouse_id], :unique => true
  end
end
