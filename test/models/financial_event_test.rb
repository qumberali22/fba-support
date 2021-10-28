# == Schema Information
#
# Table name: financial_events
#
#  id                 :integer          not null, primary key
#  amazon_order_id    :string(255)
#  amount_type        :string(255)
#  posted_date        :datetime
#  seller_sku_id      :bigint
#  transaction_type   :string(255)
#  quantity           :integer
#  amount             :float(24)
#  currency_code      :string(255)
#  created_at         :datetime         not null
#  updated_at         :datetime         not null
#  reconcile_status   :string(255)      default("pending")
#  user_id            :integer
#  is_quantity_synced :boolean          default(FALSE)
#  synced_quantity    :integer          default(0)
#
# Indexes
#
#  index_financial_events_on_amazon_order_id   (amazon_order_id)
#  index_financial_events_on_amount_type       (amount_type)
#  index_financial_events_on_posted_date       (posted_date)
#  index_financial_events_on_seller_sku_id     (seller_sku_id)
#  index_financial_events_on_transaction_type  (transaction_type)
#  index_financial_events_on_user_id           (user_id)
#  unique_record                               (amazon_order_id,amount_type,posted_date,seller_sku_id,transaction_type,user_id) UNIQUE
#  user_financial_event                        (user_id,posted_date,amazon_order_id,seller_sku_id,amount_type,transaction_type) UNIQUE
#

require 'test_helper'

class FinancialEventTest < ActiveSupport::TestCase
  # test "the truth" do
  #   assert true
  # end
end
