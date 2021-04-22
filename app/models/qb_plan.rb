# == Schema Information
#
# Table name: qb_plans
#
#  id         :integer          not null, primary key
#  name       :string(255)
#  amount     :float(24)
#  interval   :integer
#  created_at :datetime         not null
#  updated_at :datetime         not null
#

class QbPlan < ApplicationRecord
  has_many :qb_subscription
end
