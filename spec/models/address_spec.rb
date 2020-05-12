# == Schema Information
#
# Table name: addresses
#
#  id                :integer          not null, primary key
#  addressable_type  :string(255)
#  addressable_id    :integer
#  title             :string(255)
#  address_line_1    :string(255)
#  address_line_2    :string(255)
#  city              :string(255)
#  zipcode           :string(255)
#  state_or_province :string(255)
#  country           :string(255)
#  default_address   :boolean          default(FALSE)
#  created_at        :datetime         not null
#  updated_at        :datetime         not null
#  owner_address     :boolean          default(FALSE)
#
# Indexes
#
#  index_addresses_on_address_line_1    (address_line_1)
#  index_addresses_on_address_line_2    (address_line_2)
#  index_addresses_on_addressable_id    (addressable_id)
#  index_addresses_on_addressable_type  (addressable_type)
#  index_addresses_on_city              (city)
#  index_addresses_on_default_address   (default_address)
#  index_addresses_on_title             (title)
#  index_addresses_on_zipcode           (zipcode)
#

require 'rails_helper'

RSpec.describe Address, type: :model do
  pending "add some examples to (or delete) #{__FILE__}"
end
