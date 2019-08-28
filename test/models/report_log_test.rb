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

require 'test_helper'

class ReportLogTest < ActiveSupport::TestCase
  # test "the truth" do
  #   assert true
  # end
end
