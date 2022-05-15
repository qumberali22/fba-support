class AddNewColumnToReportsDatum < ActiveRecord::Migration[5.0]
  def change
    add_column :reports_data, :processing_status, :string
  end
end
