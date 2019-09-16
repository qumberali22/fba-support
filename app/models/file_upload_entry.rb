# == Schema Information
#
# Table name: file_upload_entries
#
#  id             :integer          not null, primary key
#  file_upload_id :integer
#  entry_id       :integer
#  cost           :float(24)
#  pack_count     :integer
#  created_at     :datetime         not null
#  updated_at     :datetime         not null
#  vendor_sku     :string(255)
#

class FileUploadEntry < ApplicationRecord
  belongs_to :file_upload
  belongs_to :entry
end
