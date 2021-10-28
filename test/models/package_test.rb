# == Schema Information
#
# Table name: packages
#
#  id                   :integer          not null, primary key
#  dimenstion_unit      :string(255)
#  length               :float(24)
#  width                :float(24)
#  height               :float(24)
#  weight_unit          :string(255)
#  weight               :float(24)
#  transport_content_id :integer
#  created_at           :datetime         not null
#  updated_at           :datetime         not null
#  s_box_id             :integer
#
# Indexes
#
#  index_packages_on_s_box_id  (s_box_id)
#

require 'test_helper'

class PackageTest < ActiveSupport::TestCase
  # test "the truth" do
  #   assert true
  # end
end
