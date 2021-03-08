class AddIsNoDataColumnInMwsReportRequest < ActiveRecord::Migration[5.0]
  def up
    add_column :mws_report_requests, :done_no_data, :boolean, default: false
  end

  def down
    remove_column :mws_report_requests, :done_no_data
  end
end
