# == Schema Information
#
# Table name: file_uploads
#
#  id                               :integer          not null, primary key
#  file_name                        :string(255)
#  file_url                         :string(255)
#  output_file_url                  :string(255)
#  output_file_name                 :string(255)
#  user_id                          :integer
#  vendor_id                        :integer
#  created_at                       :datetime         not null
#  updated_at                       :datetime         not null
#  last_processed_at                :datetime
#  status                           :string(255)
#  progress                         :integer          default(0)
#  error_message                    :string(255)
#  matching_last_processed_at       :datetime
#  lowest_price_last_processed_at   :datetime
#  competitive_last_processed_at    :datetime
#  estimate_fee_last_processed_at   :datetime
#  scraping_last_processed_at       :datetime
#  est_sale_last_processed_at       :datetime
#  last_file_finalize_processed_at  :datetime
#  outer_category_last_processed_at :datetime
#  inbound_fee                      :float(24)
#  real_prep_fee                    :boolean          default(FALSE)
#  prep_details_last_processed_at   :datetime
#  ecs_task_id                      :string(255)
#  file_type                        :string(255)
#  processing_file_url              :string(255)
#
# Indexes
#
#  index_file_uploads_on_status     (status)
#  index_file_uploads_on_user_id    (user_id)
#  index_file_uploads_on_vendor_id  (vendor_id)
#

#  id                             :integer          not null, primary key
#  file_name                      :string(255)
#  file_url                       :string(255)
#  output_file_url                :string(255)
#  output_file_name               :string(255)
#  user_id                        :integer
#  vendor_id                      :integer
#  created_at                     :datetime         not null
#  updated_at                     :datetime         not null
#  last_processed_at              :datetime
#  status                         :string(255)
#  progress                       :integer          default(0)
#  error_message                  :string(255)
#  matching_last_processed_at     :datetime
#  lowest_price_last_processed_at :datetime
#  competitive_last_processed_at  :datetime
#  estimate_fee_last_processed_at :datetime
#  scraping_last_processed_at     :datetime
#  est_sale_last_processed_at     :datetime

#
# Indexes
#
#  index_file_uploads_on_status     (status)
#  index_file_uploads_on_user_id    (user_id)
#  index_file_uploads_on_vendor_id  (vendor_id)
#

class FileUpload < ApplicationRecord
  require 'axlsx'

  scope :processable, -> { where(output_file_url: nil, error_message: nil) }
  scope :finalizeable, -> { where(status: nil) }

  has_many :entries
  belongs_to :user
  belongs_to :vendor

  def as_json(attrs = {})
    super.tap do |hash|
      hash["vendor"] = vendor
      hash["user"] = user
      hash["processing_entries"] = count_by_status("processing")
      hash["processed_entries"] = count_by_status("processed")
      hash["errored_entries"] = count_by_status("error")
      hash["current_progress"] = progress
    end
  end

  def set_progress_according_to_step(current_step)
    step = if current_step == "Initiate"
            0.5
           elsif current_step == "FetchMatchingProductDataService"
             1
           elsif current_step == "FetchLowestPriceListingService"
             2
           elsif current_step == "FetchCompetitivePricingDataService"
             3
           elsif current_step == "FetchFeeEstimateService"
             4
           elsif current_step == "SavingVendorItems"
             5
           end
    update(progress: (20 * step).to_i)
  end

  def count_by_status(status)
    entries.where(status: status).count
  end

  def current_progress
    return 100 if output_file_url.present?

    total = entries.count
    done  = entries.where(service_status: 8).count
    return 0 if total == 0 and done == 0

    percentage = ((done.to_f / total.to_f) * 100)
    return 0 if percentage.infinite?

    entry_percentage = 5
    percentage == 100 ? percentage : entry_percentage + percentage
    percentage == 100 ? (percentage - 10).to_i : percentage.to_i
  end

  def generate_file_name
    "#{file_name.gsub('.csv', '')}-#{id}-#{created_at.strftime("%d%m%Y")}.xlsx"
  end

  def generate_xlsx
    GenerateFileOutputService.new(self).generate_catalog_output
  end

  def generate_vendor_items
    columns = [:vendorasin_id, :asin, :catalog_cost, :vendortitle,
               :vendorsku, :vendor_id, :item_description, :inbound_fee]
    processed_entries = entries.processed.load
    if processed_entries.count == 0
      update(status: "errored", error_message: "No Valid Entries found")
      return
    end
    total_arrays = processed_entries.find_in_batches(batch_size: 2000)
    array_count = total_arrays.count
    id_type = processed_entries.first.id_type

    total_arrays.each_with_index do |list, index|
      asins = list.map{|list_item| list_item.asin}.uniq
      data_arr = []
      list.each_with_index do |entry, entry_index|
        next if entry.status == "error" || entry.id_value.blank?
        current_vendor_asins = Vendorasin.where(entry.id_type.downcase => entry.id_value).or(Vendorasin.where(asin: entry.asin));
        if current_vendor_asins.present?
          current_vendor_asins.each do |vendor_asin|
            data_arr << {
              vendorasin_id: vendor_asin.id,
              asin:          vendor_asin.asin,
              catalog_cost:  entry.cost.to_f,
              vendortitle:   vendor_asin.name,
              case_quantity: entry.pack_count || 1,
              vendorsku:     entry.vendor_sku,
              vendor_id:     vendor.id,
              item_description: entry.item_description,
              inbound_fee: inbound_fee
            }
          end
        end
      end

      data_arr.each_slice(2000).each do |arr_item|
        puts "TIME START IMPORTING #{Time.now} for #{id}"
        puts arr_item.count
        Vendoritem.import(columns,
                          arr_item,
                          on_duplicate_key_update: [:asin, :catalog_cost, :vendortitle,
                                                    :upc, :vendorsku,
                                                    :item_description, :inbound_fee])
        puts "TIME END IMPORTING #{Time.now} #{id}"
      end

      puts "Processed #{index + 1} out of #{array_count} collections of total #{processed_entries.count} of file #{id}: #{file_name}"
    end
    generate_xlsx
  end

end
