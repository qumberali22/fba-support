# == Schema Information
#
# Table name: file_uploads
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

#  matching_last_processed_at     :datetime         default(Thu, 24 Oct 2019 17:27:46 UTC +00:00)
#  lowest_price_last_processed_at :datetime         default(Thu, 24 Oct 2019 17:27:46 UTC +00:00)
#  competitive_last_processed_at  :datetime         default(Thu, 24 Oct 2019 17:27:46 UTC +00:00)
#  estimate_fee_last_processed_at :datetime         default(Thu, 24 Oct 2019 17:27:46 UTC +00:00)
#  scraping_last_processed_at     :datetime         default(Thu, 24 Oct 2019 17:27:46 UTC +00:00)
#  est_sale_last_processed_at     :datetime         default(Thu, 24 Oct 2019 17:27:46 UTC +00:00)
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

require 'test_helper'

class FileUploadsControllerTest < ActionDispatch::IntegrationTest
  # test "the truth" do
  #   assert true
  # end
end
