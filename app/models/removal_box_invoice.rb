# == Schema Information
#
# Table name: removal_box_invoices
#
#  id                 :integer          not null, primary key
#  tracking_number    :string(255)
#  no_of_items        :integer
#  units              :integer
#  box_amount         :float(24)
#  units_amount       :float(24)
#  removal_invoice_id :integer
#  created_at         :datetime         not null
#  updated_at         :datetime         not null
#
# Indexes
#
#  index_removal_box_invoices_on_removal_invoice_id  (removal_invoice_id)
#

class RemovalBoxInvoice < ApplicationRecord
  belongs_to :removal_invoice
end
