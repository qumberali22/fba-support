# == Schema Information
#
# Table name: file_uploads
#
#  id                :integer          not null, primary key
#  file_name         :string(255)
#  file_url          :string(255)
#  output_file_url   :string(255)
#  output_file_name  :string(255)
#  user_id           :integer
#  vendor_id         :integer
#  created_at        :datetime         not null
#  updated_at        :datetime         not null
#  last_processed_at :datetime
#  status            :string(255)
#  progress          :integer          default(0)
#  error_message     :string(255)
#
# Indexes
#
#  index_file_uploads_on_status     (status)
#  index_file_uploads_on_user_id    (user_id)
#  index_file_uploads_on_vendor_id  (vendor_id)
#

class FileUpload < ApplicationRecord
  has_many :file_upload_entries
  has_many :entries, through: :file_upload_entries
  belongs_to :user
  belongs_to :vendor

  def as_json(attrs = {})
    super.tap do |hash|
      hash["vendor"] = vendor
      hash["user"] = user
      hash["processing_entries"] = count_by_status("processing")
      hash["processed_entries"] = count_by_status("processed")
      hash["errored_entries"] = count_by_status("error")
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

  def generate_csv
    directory_name = "output_files"
    Dir.mkdir(directory_name) unless File.exists?(directory_name)

    headers = ["ASIN", "UPC", "COST", "Buy Box Price", "Item Name", "Product Description",
              "Brand", "Sales Rank", "Package Quantity", "Reference Offer",
              "Reference Offer Type",	"Amazon Offers",	"FBA Fee",
              "Storage Fee",	"Variable Closing Fee",	"Comm. Pct",
              "Comm. Fee",	"Inbound Shipping",	"Profit",	"Est Sales/Month",
              "# Total Offers",	"# FBA Offers",	"# FBM Offers",
              "Lowest FBA Offer",	"Lowest MFN Offer",	"IsBuybox FBA",
              "Product Type",	"Ranked Category",	"Weigth",	"Length",	"Width",
              "Height", "Package Weight", "Package Length", "Package Width",
              "Package Height"]
    id_type = entries.first.id_type
    id_values = entries.processed.map(&:id_value)
    vendor_items = user.vendoritems.joins(:vendorasin).where(vendor_id: vendor.id, vendorasins: {id_type => id_values})
    output_file_name = "#{file_name.gsub('.csv', '')}-#{id}-#{created_at.strftime("%d%m%Y")}.csv"
    output_file_url = "#{Rails.root}/output_files/#{output_file_name}"
    update(output_file_name: output_file_name,
           output_file_url: output_file_url)
    csv_data = CSV.open(output_file_url, "wb") do |csv|
      csv << headers
      batches_count = (vendor_items.count < 10) ? 1 : (vendor_items.count / 10)
      Parallel.map(vendor_items.each_slice(batches_count), in_threads: 10) { |list|
        list.each do |item|
          next unless item.vendorasin
          csv << [ item.asin, item.vendorasin.upc, item.cost.to_f,
                   item.vendorasin.buyboxprice,
                   item.vendortitle, item.vendorasin.name,
                   item.vendorasin.try(:brand).try(:name),
                   item.vendorasin.salesrank, item.vendorasin.packagequantity,
                   item.vendorasin.referenceoffer, item.vendorasin.referenceoffertype,
                   item.vendorasin.fbaoffers, item.vendorasin.fbafee,
                   item.vendorasin.storagefee, item.vendorasin.variableclosingfee,
                   item.vendorasin.commissionpct, item.vendorasin.commissiionfee,
                   item.vendorasin.inboundshipping, item.profit,
                   item.try(:seller_sku).try(:last30daysales),
                   item.vendorasin.totaloffers, item.vendorasin.fbaoffers,
                   item.vendorasin.fbmoffers, item.vendorasin.lowestfbaoffer, item.vendorasin.lowestfbmoffer, item.vendorasin.isbuyboxfba,
                   item.vendorasin.try(:product_type).try(:name), item.vendorasin.try(:raked_category).try(:name),
                   item.vendorasin.weight, item.vendorasin.length,
                   item.vendorasin.width, item.vendorasin.height,
                   item.vendorasin.packageweight, item.vendorasin.packagelength,
                   item.vendorasin.packagewidth, item.vendorasin.packageheight
                  ]
        end
      }
    end

  end
end
