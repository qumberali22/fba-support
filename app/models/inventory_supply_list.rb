# == Schema Information
#
# Table name: inventory_supply_lists
#
#  id                                    :integer          not null, primary key
#  condition                             :string(255)
#  total_supply_quantity                 :integer
#  earliest_availability_timepoint_type  :string(255)
#  earliest_availability_date_time       :datetime
#  earliest_availability_currency_amount :float(24)
#  fnsku                                 :string(255)
#  in_stock_supply_quantity              :integer
#  asin                                  :string(255)
#  seller_sku                            :string(255)
#  user_id                               :integer
#  created_at                            :datetime         not null
#  updated_at                            :datetime         not null
#
# Indexes
#
#  index_inventory_supply_lists_on_user_id  (user_id)
#

class InventorySupplyList < ApplicationRecord
  belongs_to :user
  has_many :supply_details
end
