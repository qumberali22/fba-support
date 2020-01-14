# == Schema Information
#
# Table name: storage_invoice_line_items
#
#  id                 :integer          not null, primary key
#  location_id        :integer
#  storage_invoice_id :integer
#  month              :string(255)
#  year               :string(255)
#  created_at         :datetime         not null
#  updated_at         :datetime         not null
#  in_use             :boolean          default(TRUE)
#
# Indexes
#
#  index_storage_invoice_line_items_on_location_id         (location_id)
#  index_storage_invoice_line_items_on_storage_invoice_id  (storage_invoice_id)
#

require 'rails_helper'

RSpec.describe StorageInvoiceLineItem, type: :model do
  pending "add some examples to (or delete) #{__FILE__}"
end
