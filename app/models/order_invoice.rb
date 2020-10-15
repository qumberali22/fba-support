# == Schema Information
#
# Table name: order_invoices
#
#  id         :integer          not null, primary key
#  order_id   :string(255)
#  file_url   :text(65535)
#  created_at :datetime         not null
#  updated_at :datetime         not null
#

class OrderInvoice < ApplicationRecord
  belongs_to :order, class_name: "PendingPoIndex", foreign_key: "order_id", primary_key: "order_id"
end
