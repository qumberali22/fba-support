# == Schema Information
#
# Table name: rs_images
#
#  id                      :integer          not null, primary key
#  name                    :string(255)
#  url                     :text(65535)
#  fba_removal_shipment_id :integer
#  created_at              :datetime         not null
#  updated_at              :datetime         not null
#
# Indexes
#
#  index_rs_images_on_fba_removal_shipment_id  (fba_removal_shipment_id)
#

class RsImage < ApplicationRecord
  belongs_to :fba_removal_shipment
end
