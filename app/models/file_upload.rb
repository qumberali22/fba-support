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
      hash["current_progress"] = current_progress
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
    done  = entries.where(service_status: "8").count
    return 0 if total == 0 and done == 0

    entry_percentage = 5
    percentage = ((done.to_f / total.to_f) * 100)
    percentage == 100 ? percentage : entry_percentage + percentage
    percentage == 100 ? (percentage - 10).to_i : percentage.to_i
  end

  def generate_file_name
    "#{file_name.gsub('.csv', '')}-#{id}-#{created_at.strftime("%d%m%Y")}.xlsx"
  end

  def generate_xlsx
    GenerateFileOutputService.new(self).generate_catalog_output
  end

end
