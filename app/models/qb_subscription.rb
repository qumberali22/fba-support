# == Schema Information
#
# Table name: qb_subscriptions
#
#  id              :integer          not null, primary key
#  plan_id         :integer
#  last_charged_at :datetime
#  user_id         :integer
#  created_at      :datetime         not null
#  updated_at      :datetime         not null
#
# Indexes
#
#  index_qb_subscriptions_on_plan_id  (plan_id)
#  index_qb_subscriptions_on_user_id  (user_id)
#

class QbSubscription < ApplicationRecord
  belongs_to :qb_plan
  belongs_to :user
  validates_uniqueness_of :user_id

  def as_json(option={})
    super.tap do |hash|
      hash["plan"] = qb_plan
    end
  end

end
