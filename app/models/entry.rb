# == Schema Information
#
# Table name: entries
#
#  id               :integer          not null, primary key
#  id_type          :string(255)      default("ASIN")
#  id_value         :string(255)
#  title            :string(255)
#  description      :string(255)
#  vendorasin_id    :integer
#  status           :string(255)      default("processing")
#  created_at       :datetime         not null
#  updated_at       :datetime         not null
#  error_message    :string(255)      default("N/A")
#  service_status   :string(5)        default("0")
#  asin             :string(255)
#  file_upload_id   :integer
#  cost             :float(24)
#  pack_count       :integer
#  case_quantity    :integer
#  vendor_sku       :string(255)
#  item_description :string(255)
#
# Indexes
#
#  index_entries_on_file_upload_id                           (file_upload_id)
#  index_entries_on_file_upload_id_and_id_type_and_id_value  (file_upload_id,id_type,id_value) UNIQUE
#  index_entries_on_id_type                                  (id_type)
#  index_entries_on_id_value                                 (id_value)
#  index_entries_on_service_status                           (service_status)
#  index_entries_on_vendorasin_id                            (vendorasin_id)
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
  belongs_to :file_upload

  belongs_to :vendorasin

  scope :processed, -> {where(status: "processed")}
  scope :processing, -> {where(status: "processing")}
  scope :errored, -> {where(status: "error")}

  scope :reject_nil_asins, -> { where.not(asin: nil) }

  def self.generate_vendor_items(file_upload)

    columns = [:vendorasin_id, :asin, :cost, :vendortitle, :upc,
               :packcount, :vendorsku, :vendor_id, :item_description, :inbound_fee]
    file_entries = FileUploadEntry.where(entry_id: self.ids, file_upload_id: file_upload.id)
    user = file_upload.user
    vendor = file_upload.vendor
    file_entries.each_slice(2000).each do |list|
      data_arr = []
      list.each do |file_upload_entry|
        next if file_upload_entry.entry.status == "error" || file_upload_entry.entry.id_value.blank?
        vendor_asins = Vendorasin.where(file_upload_entry.entry.id_type.downcase => file_upload_entry.entry.id_value).or(Vendorasin.where(asin: file_upload_entry.entry.asin))
        next if vendor_asins.blank?
        vendor_asins.each do |vendor_asin|
          data_arr << {
            vendorasin_id: vendor_asin.id,
            asin:          vendor_asin.asin,
            cost:          file_upload_entry.cost.to_f,
            vendortitle:   vendor_asin.name,
            upc:           vendor_asin.upc,
            case_quantity: file_upload_entry.pack_count || 1,
            packcount:     vendor_asin.pack_count_for_vendor_item,
            vendorsku:     file_upload_entry.vendor_sku,
            vendor_id:     vendor.id,
            item_description: file_upload_entry.item_description,
            inbound_fee: file_upload.inbound_fee
          }
        end
      end
      Vendoritem.import(columns,
                        data_arr,
                        validate: true,
                        on_duplicate_key_update: [:asin, :cost, :vendortitle,
                                                  :upc, :packcount, :vendorsku,
                                                  :item_description, :inbound_fee])
    end
    file_upload.generate_xlsx
  end
end
