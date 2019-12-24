# == Schema Information
#
# Table name: supply_details
#
#  id                                         :integer          not null, primary key
#  asin                                       :string(255)
#  latest_available_to_pick_timepoint_type    :string(255)
#  latest_available_to_pick_date_time         :datetime
#  earliest_available_to_pick_timepoint_type  :string(255)
#  earliest_available_to_pick_date_time       :datetime
#  latest_available_to_pick_currency_amount   :float(24)
#  earliest_available_to_pick_currency_amount :float(24)
#  supply_type                                :string(255)
#  quantity                                   :integer
#  inventory_supply_list_id                   :integer
#  created_at                                 :datetime         not null
#  updated_at                                 :datetime         not null
#
# Indexes
#
#  index_supply_details_on_inventory_supply_list_id  (inventory_supply_list_id)
#

class SupplyDetail < ApplicationRecord
  belongs_to :inventory_supply_list
end
