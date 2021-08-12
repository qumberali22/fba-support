# == Schema Information
#
# Table name: visitors
#
#  id         :integer          not null, primary key
#  user_name  :string(255)
#  email      :string(255)
#  created_at :datetime         not null
#  updated_at :datetime         not null
#

require 'rails_helper'

RSpec.describe Visitor, type: :model do
  pending "add some examples to (or delete) #{__FILE__}"
end
