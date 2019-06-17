# == Schema Information
#
# Table name: palletes
#
#  id                   :integer          not null, primary key
#  dimension_unit       :string(255)
#  length               :float(24)
#  width                :float(24)
#  height               :float(24)
#  weight_unit          :string(255)
#  weight               :float(24)
#  is_stacked           :boolean          default(FALSE)
#  transport_content_id :integer
#  created_at           :datetime         not null
#  updated_at           :datetime         not null
#

require 'test_helper'

class PalleteTest < ActiveSupport::TestCase
  # test "the truth" do
  #   assert true
  # end
end
