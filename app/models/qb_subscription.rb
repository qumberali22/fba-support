# == Schema Information
#
# Table name: qb_subscriptions
#
#  id              :integer          not null, primary key
#  qb_plan_id      :integer
#  last_charged_at :datetime
#  user_id         :integer
#  created_at      :datetime         not null
#  updated_at      :datetime         not null
#  qb_charge_id    :string(255)
#  status          :string(255)
#  start_date      :datetime
#  end_date        :datetime
#  charge_status   :string(255)
#
# Indexes
#
#  index_qb_subscriptions_on_qb_plan_id  (qb_plan_id)
#  index_qb_subscriptions_on_user_id     (user_id)
#

class QbSubscription < ApplicationRecord
  belongs_to :qb_plan
  belongs_to :user
  after_save :update_subscription_detail

  def as_json(option={})
    super.tap do |hash|
      hash["trial_start"] = user.trial_start_at
      hash["trial_end"] = (user.trial_start_at.present?) ? user.trial_start_at + 30.days : nil
      hash["next_charge_on"] = (last_charged_at.present?) ? last_charged_at + 30.days : DateTime.now + 30.days
      hash["plan"] = qb_plan
    end
  end

  def plan_upgraded(new_plan)
    new_plan.amount > qb_plan.amount
  end

  def update_subscription_detail
    if status_changed? && (status == "active")
      update_columns(start_date: DateTime.now, end_date: DateTime.now + 30.days)
    end
  end

end
