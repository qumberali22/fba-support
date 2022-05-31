class AddNewColumnsInReportsDatumAndReportSyncHistory < ActiveRecord::Migration[5.0]
  def change
    add_column :reports_data, :end_time, :datetime
    add_column :report_sync_histories, :end_time, :datetime
  end
end
