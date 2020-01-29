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

class StorageInvoiceLineItem < ApplicationRecord
  belongs_to :location
  belongs_to :storage_invoice
  # validates_uniqueness_of :location_id, scope:  [:year, :month, :storage_invoice_id]
  before_create :set_month_and_year

  def set_month_and_year
    self.month = I18n.l(Time.current, format: "%B")
    self.year = I18n.l(Time.current, format: "%Y")
  end
end
