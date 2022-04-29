# frozen_string_literal: true

# == Schema Information
#
# Table name: report_sync_histories
#
#  id              :integer          not null, primary key
#  report_type     :string(255)
#  last_synced_at  :datetime
#  user_id         :integer
#  created_at      :datetime         not null
#  updated_at      :datetime         not null
#
#  Indexes
#
#  index_on_user_id                  (user_id)
class ReportSyncHistory < ApplicationRecord
  belongs_to :user
end
