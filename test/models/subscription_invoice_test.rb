# == Schema Information
#
# Table name: subscription_invoices
#
#  id                        :integer          not null, primary key
#  invoice_name              :string(255)
#  description               :string(255)
#  stripe_id                 :string(255)
#  user_id                   :integer
#  amount_due                :float(24)
#  amount_paid               :float(24)
#  invoice_type              :string(255)
#  invoice_from              :datetime
#  invoice_to                :datetime
#  status                    :string(255)
#  created_at                :datetime         not null
#  updated_at                :datetime         not null
#  skip_failure_notification :boolean          default(FALSE)
#
# Indexes
#
#  index_subscription_invoices_on_invoice_name  (invoice_name)
#  index_subscription_invoices_on_status        (status)
#  index_subscription_invoices_on_stripe_id     (stripe_id) UNIQUE
#  index_subscription_invoices_on_user_id       (user_id)
#

require 'test_helper'

class SubscriptionInvoiceTest < ActiveSupport::TestCase
  # test "the truth" do
  #   assert true
  # end
end
