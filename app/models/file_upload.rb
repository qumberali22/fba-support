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
    step = if current_step == "FetchMatchingProductDataService"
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
    update(progress: (20 * step))
  end

  def count_by_status(status)
    entries.where(status: status).count
  end

end
