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

require 'test_helper'

class EntryTest < ActiveSupport::TestCase
  # test "the truth" do
  #   assert true
  # end
end
