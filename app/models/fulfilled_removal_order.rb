# == Schema Information
#
# Table name: fulfilled_removal_orders
#
#  id         :integer          not null, primary key
#  order_id   :string(255)
#  sku        :string(255)
#  created_at :datetime         not null
#  updated_at :datetime         not null
#

class FulfilledRemovalOrder < ApplicationRecord
end
