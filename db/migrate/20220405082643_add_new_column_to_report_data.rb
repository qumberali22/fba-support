class AddNewColumnToReportData < ActiveRecord::Migration[5.0]
  def change
    add_column :reports_data, :store_id, :integer
  end
end
