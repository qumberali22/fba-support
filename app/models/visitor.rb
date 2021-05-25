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

class Visitor < ApplicationRecord
end
