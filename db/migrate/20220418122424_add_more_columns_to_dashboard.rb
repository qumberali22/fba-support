class AddMoreColumnsToDashboard < ActiveRecord::Migration[5.0]
  def change
    add_column :dashboards, :at_vendor_cost, :integer
    add_column :dashboards, :in_transit_to_3pl_cost, :integer
    add_column :dashboards, :at_3pl_arrived_cost, :integer
    add_column :dashboards, :at_3pl_working_cost, :integer
    add_column :dashboards, :shipped_summary_cost, :integer
  end
end
