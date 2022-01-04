# == Schema Information
#
# Table name: affiliate_invoices
#
#  id                                    :integer          not null, primary key
#  user_id                               :integer
#  sales                                 :float(24)
#  profit_with_cost                      :float(24)
#  profit_without_cost                   :float(24)
#  cost                                  :float(24)
#  tirty_percent_profit_with_cost        :float(24)
#  month                                 :string(255)
#  year                                  :string(255)
#  created_at                            :datetime         not null
#  updated_at                            :datetime         not null
#  pdf_url                               :string(255)
#  csv_url                               :string(255)
#  name                                  :string(255)
#  sales_by_fbm                          :float(24)
#  sales_by_fba                          :float(24)
#  cost_by_fbm                           :float(24)
#  cost_by_fba                           :float(24)
#  profit_with_cost_by_fbm               :float(24)
#  profit_with_cost_by_fba               :float(24)
#  tirty_percent_profit_with_cost_by_fbm :float(24)
#  tirty_percent_profit_with_cost_by_fma :float(24)
#  refund_sales                          :float(24)
#  refund_cost                           :float(24)
#  invoice_type                          :string(255)
#  total_shipping_fee                    :float(24)
#  total_packaging_fee                   :float(24)
#
# Indexes
#
#  index_affiliate_invoices_on_user_id  (user_id)
#

class AffiliateInvoice < ApplicationRecord
  belongs_to :user
  validates_uniqueness_of :user_id, scope:  [:year, :month, :invoice_type], message: "aleready have this month invoice."

  def generate_affiliate_invoice_name
    "Affiliate Invoice - #{user.first_name} - #{1.month.ago.month}/#{(1.month.ago).year}"
  end

  def invoice_number
    "#{id}#{created_at.to_i}"
  end

end
