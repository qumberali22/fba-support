# == Schema Information
#
# Table name: po_stats
#
#  id                          :integer          not null, primary key
#  order_quantity              :integer
#  order_cost                  :float(24)
#  quantity_on_invoice         :integer
#  cost_on_invoice             :float(24)
#  warehouse_received_quantity :integer
#  warehouse_received_cost     :float(24)
#  shipped_to_amz_quantity     :integer
#  amz_received_quantity       :integer
#  amz_received_cost           :float(24)
#  reimbursed_quantity         :integer
#  reimbursed_cost             :float(24)
#  user_id                     :integer
#  created_at                  :datetime         not null
#  updated_at                  :datetime         not null
#  shipped_to_amz_cost         :float(24)
#  warehouse_pending_quantity  :integer
#  warehouse_pending_cost      :float(24)
#
# Indexes
#
#  index_po_stats_on_user_id  (user_id)
#

require 'rails_helper'

RSpec.describe PoStat, type: :model do
  pending "add some examples to (or delete) #{__FILE__}"
end
