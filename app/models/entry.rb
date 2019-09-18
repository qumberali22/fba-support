# == Schema Information
#
# Table name: entries
#
#  id            :integer          not null, primary key
#  id_type       :string(255)      default("ASIN")
#  id_value      :string(255)
#  title         :string(255)
#  description   :string(255)
#  vendorasin_id :integer
#  status        :string(255)      default("processing")
#  created_at    :datetime         not null
#  updated_at    :datetime         not null
#

class Entry < ApplicationRecord
  has_many :file_upload_entries
  has_many :file_uploads, through: :file_upload_entries

  belongs_to :vendorasin

  scope :processed, -> {where(status: "processed")}
  scope :processing, -> {where(status: "processing")}
  scope :errored, -> {where(status: "error")}

  def self.generate_vendor_items
    file_entries = FileUploadEntry.where(entry_id: self.ids)
    file_entries.each do |file_upload_entry|
      vendor_asin = vendor_asin = file_upload_entry.entry.vendorasin
      if vendor_asin
        vendor_asin = Vendorasin.find_by(file_upload_entry.entry.id_type.downcase => file_upload_entry.entry.id_value)
        file_upload_entry.entry.update(vendorasin_id: vendor_asin.id) if vendor_asin
      end
      next if file_upload_entry.entry.status == "error" || vendor_asin.nil?

      user = file_upload_entry.file_upload.user
      vendor = file_upload_entry.file_upload.vendor
      vendor_item = vendor.vendoritems.find_or_create_by(vendorasin_id: file_upload_entry.entry.vendorasin.id)
      seller_sku = user.seller_skus.find_by(vendorasin_id: vendor_asin.id)
      vendor_item.update(asin: vendor_asin.asin,
                         cost: file_upload_entry.cost.to_f,
                         vendortitle: vendor_asin.name,
                         upc: vendor_asin.upc,
                         packcount: vendor_asin.packagequantity,
                         vendorsku: file_upload_entry.vendor_sku,
                         seller_sku_id: seller_sku.try(:id))
      file_upload_entry.update(vendoritem_id: vendor_item.id)
    end
  end
end
