class AddPolymorphicColumnsToLogs < ActiveRecord::Migration[5.0]
  def change
    add_column :report_logs, :reportable_type, :string
    add_column :report_logs, :reportable_id,   :integer

    add_column :report_logs, :status,          :string
    add_column :report_logs, :message,         :string
    add_column :report_logs, :history_type,    :string
    add_column :report_logs, :user_id,         :integer
    add_column :report_logs, :duration,        :time
    add_column :report_logs, :fetched_records, :integer
    add_column :report_logs, :total_records,   :integer
    add_column :report_logs, :start_time,      :datetime
    add_column :report_logs, :end_time,        :datetime

    add_index :report_logs, [:reportable_type, :reportable_id]
  end
end
