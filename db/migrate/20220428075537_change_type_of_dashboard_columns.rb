class ChangeTypeOfDashboardColumns < ActiveRecord::Migration[5.0]
  def change
    change_column :dashboards, :at_vendor_cost, :float
    change_column :dashboards, :in_transit_to_3pl_cost, :float
    change_column :dashboards, :at_3pl_arrived_cost, :float
    change_column :dashboards, :at_3pl_working_cost, :float
    change_column :dashboards, :shipped_summary_cost, :float
  end
end
