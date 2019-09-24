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

require 'test_helper'

class FileUploadsControllerTest < ActionDispatch::IntegrationTest
  # test "the truth" do
  #   assert true
  # end
end
