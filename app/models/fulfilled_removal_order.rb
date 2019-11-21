# == Schema Information
#
# Table name: fulfilled_removal_orders
#
#  id         :integer          not null, primary key
#  order_id   :string(255)
#  sku        :string(255)
#  user_id    :integer
#  created_at :datetime         not null
#  updated_at :datetime         not null
#
# Indexes
#
#  index_fulfilled_removal_orders_on_user_id  (user_id)
#

class FulfilledRemovalOrder < ApplicationRecord
  belongs_to :user
end
