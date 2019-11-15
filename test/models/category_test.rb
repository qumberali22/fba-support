# == Schema Information
#
# Table name: categories
#
#  id                  :integer          not null, primary key
#  asin                :string(255)
#  browse_node_name    :string(255)
#  browse_path_by_name :string(255)
#  has_children        :boolean
#  browse_node_id      :string(255)
#  browse_path_by_id   :string(255)
#  marketplace_id      :string(255)
#  created_at          :datetime         not null
#  updated_at          :datetime         not null
#

require 'test_helper'

class CategoryTest < ActiveSupport::TestCase
  # test "the truth" do
  #   assert true
  # end
end
