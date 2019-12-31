# == Schema Information
#
# Table name: invoiceables
#
#  id           :integer          not null, primary key
#  invoice_id   :integer
#  invoice_type :integer
#  amount_due   :float(24)
#  amount_paid  :float(24)
#  tax          :float(24)
#  invoice_name :float(24)
#  paid_at      :datetime
#  created_at   :datetime         not null
#  updated_at   :datetime         not null
#

require 'test_helper'

class InvoiceableTest < ActiveSupport::TestCase
  # test "the truth" do
  #   assert true
  # end
end
