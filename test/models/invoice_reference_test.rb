# == Schema Information
#
# Table name: invoice_references
#
#  id               :integer          not null, primary key
#  invoiceable_id   :integer
#  invoiceable_type :string(255)
#  amount_due       :float(24)        default(0.0)
#  amount_paid      :float(24)        default(0.0)
#  tax              :float(24)        default(0.0)
#  invoice_name     :string(255)
#  paid_at          :datetime
#  created_at       :datetime         not null
#  updated_at       :datetime         not null
#  user_id          :integer
#  approved_at      :datetime
#
# Indexes
#
#  index_invoice_references_on_invoice_name      (invoice_name)
#  index_invoice_references_on_invoiceable_id    (invoiceable_id)
#  index_invoice_references_on_invoiceable_type  (invoiceable_type)
#  index_invoice_references_on_user_id           (user_id)
#

require 'test_helper'

class InvoiceReferenceTest < ActiveSupport::TestCase
  # test "the truth" do
  #   assert true
  # end
end
