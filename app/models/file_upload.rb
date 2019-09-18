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
#
# Indexes
#
#  index_file_uploads_on_status  (status)
#

class FileUpload < ApplicationRecord
  has_many :file_upload_entries
  has_many :entries, through: :file_upload_entries
  belongs_to :user
  belongs_to :vendor

  def progress
    100
  end
end
