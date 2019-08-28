# == Schema Information
#
# Table name: report_logs
#
#  id            :integer          not null, primary key
#  report_type   :string(255)
#  last_ran_at   :datetime
#  report_params :json
#  created_at    :datetime         not null
#  updated_at    :datetime         not null
#

class ReportLog < ApplicationRecord
  after_save :destroy_old_logs

  def destroy_old_logs
    ReportLog.order(last_ran_at: :desc).offset(10).destroy_all
  end

  def self.latest_financial_log
    where(report_type: "FinancialEvent").order(last_ran_at: :asc).last
  end
end
