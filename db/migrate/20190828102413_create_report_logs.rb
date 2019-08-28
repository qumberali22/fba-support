class CreateReportLogs < ActiveRecord::Migration[5.0]
  def change
    create_table :report_logs do |t|
      t.string    :report_type
      t.datetime  :last_ran_at
      t.json      :report_params
      t.timestamps
    end
  end
end
