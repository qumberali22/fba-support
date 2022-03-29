class AddColumnsToReportsData < ActiveRecord::Migration[5.0]
  def change
    add_column :reports_data, :seller_id, :string
    add_column :reports_data, :marketplace_id, :string
    add_column :reports_data, :report_type, :string
  end
end
