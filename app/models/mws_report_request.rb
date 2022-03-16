# == Schema Information
#
# Table name: mws_report_requests
#
#  id                       :integer          not null, primary key
#  report_request_id        :string(255)
#  report_id                :string(255)
#  report_type              :string(255)
#  start_date               :date
#  end_date                 :date
#  report_processing_status :string(255)
#  report_read_status       :string(255)
#  attempt                  :integer
#  created_at               :datetime         not null
#  updated_at               :datetime         not null
#  user_id                  :integer
#  user_market_place_id     :integer
#  done_no_data             :boolean          default(FALSE)
#
# Indexes
#
#  index_mws_report_requests_on_user_id               (user_id)
#  index_mws_report_requests_on_user_market_place_id  (user_market_place_id)
#

class MwsReportRequest < ApplicationRecord
    belongs_to  :user

    default_scope { where(report_type: "_GET_STRANDED_INVENTORY_UI_DATA_") }
    scope :not_listed, -> {where("attempt < 5 and report_read_status = 'not_yet'")}
    scope :readable_listed, -> {where("report_read_status = 'ready'").or(where(done_no_data: true))}

end
