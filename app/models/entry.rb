# == Schema Information
#
# Table name: entries
#
#  id             :integer          not null, primary key
#  id_type        :string(255)      default("ASIN")
#  id_value       :string(255)
#  title          :string(255)
#  description    :string(255)
#  vendorasin_id  :integer
#  status         :string(255)      default("processing")
#  created_at     :datetime         not null
#  updated_at     :datetime         not null
#  error_message  :string(255)      default("N/A")
#  service_status :string(255)      default("Initial")
#  asin           :string(255)
#
# Indexes
#
#  index_entries_on_id_type               (id_type)
#  index_entries_on_id_type_and_id_value  (id_type,id_value) UNIQUE
#  index_entries_on_id_value              (id_value)
#  index_entries_on_vendorasin_id         (vendorasin_id)
#

#  id             :integer          not null, primary key
#  id_type        :string(255)      default("ASIN")
#  id_value       :string(255)
#  title          :string(255)
#  description    :string(255)
#  vendorasin_id  :integer
#  status         :string(255)      default("processing")
#  created_at     :datetime         not null
#  updated_at     :datetime         not null
#  error_message  :string(255)      default("N/A")
#  service_status :string(255)      default("0")
#  asin           :string(255)

#
# Indexes
#
#  index_entries_on_vendorasin_id  (vendorasin_id)
#

class Entry < ApplicationRecord
  has_many :file_upload_entries
  has_many :file_uploads, through: :file_upload_entries

  belongs_to :vendorasin

  scope :processed, -> {where(status: "processed")}
  scope :processing, -> {where(status: "processing")}
  scope :errored, -> {where(status: "error")}

  scope :reject_nil_asins, -> { where.not(asin: nil) }

  def self.generate_vendor_items(file_upload)
    data_arr = []
    columns = [:vendorasin_id, :asin, :cost, :vendortitle, :upc,
               :packcount, :vendorsku, :seller_sku_id, :vendor_id, :item_description]
    file_entries = FileUploadEntry.where(entry_id: self.ids, file_upload_id: file_upload.id)
    user = file_upload.user
    vendor = file_upload.vendor
    batches_count = (file_entries.count < 10) ? 1 : (file_entries.count / 10)
    Parallel.map(file_entries.each_slice(batches_count), in_threads: 10) { |list|
      list.each do |file_upload_entry|
        next if file_upload_entry.entry.status == "error"
        vendor_asin = file_upload_entry.entry.vendorasin
        if vendor_asin.nil?
          vendor_asin = Vendorasin.find_by(file_upload_entry.entry.id_type.downcase => file_upload_entry.entry.id_value)
          file_upload_entry.entry
                           .update(vendorasin_id: vendor_asin.id) if vendor_asin
        end
        next if vendor_asin.nil?

        seller_sku = user.seller_skus.find_by(vendorasin_id: vendor_asin.id)
        data_arr << {
          vendorasin_id: file_upload_entry.entry.vendorasin.id,
          asin:          vendor_asin.asin,
          cost:          file_upload_entry.cost.to_f,
          vendortitle:   vendor_asin.name,
          upc:           vendor_asin.upc,
          packcount:     (file_upload_entry.pack_count.to_i > 0 ? file_upload_entry.pack_count.to_i : vendor_asin.pack_count_for_vendor_item),
          vendorsku:     file_upload_entry.vendor_sku,
          seller_sku_id: seller_sku.try(:id),
          vendor_id:     vendor.id,
          item_description: file_upload_entry.item_description
        }
      end
      Vendoritem.import(columns,
                        data_arr,
                        validate: true,
                        on_duplicate_key_update: [:asin, :cost, :vendortitle,
                                                  :upc, :packcount, :vendorsku,
                                                  :seller_sku_id, :item_description])
    }
    file_upload.generate_csv
  end
end
