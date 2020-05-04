# == Schema Information
#
# Table name: outbound_shipmemt_packages
#
#  id                   :integer          not null, primary key
#  outbound_shipment_id :integer
#  package_id           :integer
#  created_at           :datetime         not null
#  updated_at           :datetime         not null
#
# Indexes
#
#  index_outbound_shipmemt_packages_on_outbound_shipment_id  (outbound_shipment_id)
#  index_outbound_shipmemt_packages_on_package_id            (package_id)
#

class OutboundShipmemtPackage < ApplicationRecord
  belongs_to :outbound_shipmemt
  belongs_to :package
end
