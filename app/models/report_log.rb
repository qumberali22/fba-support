# == Schema Information
#
# Table name: report_logs
#
#  id              :integer          not null, primary key
#  report_type     :string(255)
#  last_ran_at     :datetime
#  report_params   :json
#  created_at      :datetime         not null
#  updated_at      :datetime         not null
#  reportable_type :string(255)
#  reportable_id   :integer
#  status          :string(255)
#  message         :string(255)
#  history_type    :string(255)
#  user_id         :integer
#  duration        :time
#  fetched_records :integer
#  total_records   :integer
#  start_time      :datetime
#  end_time        :datetime
#
# Indexes
#
#  index_report_logs_on_reportable_type_and_reportable_id  (reportable_type,reportable_id)
#

class ReportLog < ApplicationRecord
  belongs_to :reportable, polymorphic: true

  after_save :destroy_old_logs

  def destroy_old_logs
    ReportLog.where('created_at <= ?', 60.days.ago).destroy_all
  end

  def self.latest_financial_log
    where(report_type: "FinancialEvent").order(last_ran_at: :asc).last
  end
end
