# == Schema Information
#
# Table name: invoice_items
#
#  id                   :integer          not null, primary key
#  invoice_id           :integer
#  pending_po_id        :integer
#  invoice_received_qty :integer          default(0)
#  paid_amount          :decimal(15, 2)   default(0.0)
#
# Indexes
#
#  index_invoice_items_on_invoice_id     (invoice_id)
#  index_invoice_items_on_pending_po_id  (pending_po_id)
#

class InvoiceItem < ApplicationRecord
  belongs_to  :invoice
  belongs_to  :pending_po

  def invoice_cost
    quantity * cost
  end
end
