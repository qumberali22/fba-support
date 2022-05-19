# == Schema Information
#
# Table name: reports_data
#
#  id             :integer          not null, primary key
#  report_id      :string(255)
#  user_id        :integer
#  asset_key      :string(255)
#  created_at     :datetime         not null
#  updated_at     :datetime         not null
#  seller_id      :string(255)
#  marketplace_id :string(255)
#  report_type    :string(255)
#
# Indexes
#
#  index_reports_data_on_asset_key  (asset_key)
#  index_reports_data_on_report_id  (report_id)
#  index_reports_data_on_user_id    (user_id)
#

class ReportsDatum < ApplicationRecord
end
