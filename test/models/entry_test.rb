# == Schema Information
#
# Table name: entries
#
#  id            :integer          not null, primary key
#  id_type       :string(255)      default("ASIN")
#  id_value      :string(255)
#  title         :string(255)
#  description   :string(255)
#  vendorasin_id :integer
#  status        :string(255)      default("processing")
#  created_at    :datetime         not null
#  updated_at    :datetime         not null
#

require 'test_helper'

class EntryTest < ActiveSupport::TestCase
  # test "the truth" do
  #   assert true
  # end
end
