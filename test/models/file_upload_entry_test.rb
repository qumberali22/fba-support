# == Schema Information
#
# Table name: file_upload_entries
#
#  id               :integer          not null, primary key
#  file_upload_id   :integer
#  entry_id         :integer
#  cost             :float(24)
#  pack_count       :integer
#  created_at       :datetime         not null
#  updated_at       :datetime         not null
#  vendor_sku       :string(255)
#  vendoritem_id    :integer
#  item_description :text(16777215)
#
# Indexes
#
#  index_file_upload_entries_on_entry_id        (entry_id)
#  index_file_upload_entries_on_file_upload_id  (file_upload_id)
#  index_file_upload_entries_on_vendor_sku      (vendor_sku)
#  index_file_upload_entries_on_vendoritem_id   (vendoritem_id)
#

require 'test_helper'

class FileUploadEntryTest < ActiveSupport::TestCase
  # test "the truth" do
  #   assert true
  # end
end
