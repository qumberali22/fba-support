# == Schema Information
#
# Table name: report_logs
#
#  id              :integer          not null, primary key
#  report_type     :string(255)
#  last_ran_at     :datetime
#  report_params   :text(4294967295)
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
  belongs_to :user

  def self.latest_financial_log
    where(report_type: "FinancialEvent").order(last_ran_at: :asc).last
  end

  def self.financial_logs_for_last
    where(report_type: "FinancialEvent").where("created_at >= ? AND created_at < ?", (Date.today - 1.day).to_time, Date.today.to_time)
  end

end
