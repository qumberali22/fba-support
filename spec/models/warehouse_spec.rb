# == Schema Information
#
# Table name: warehouses
#
#  id                :integer          not null, primary key
#  address_line_1    :string(255)
#  address_line_2    :string(255)
#  city              :string(255)
#  created_at        :datetime         not null
#  updated_at        :datetime         not null
#  user_id           :integer
#  zipcode           :string(255)
#  state_or_province :string(255)
#  owner_warehouse   :boolean          default(FALSE)
#  title             :string(255)
#  country           :string(255)
#

require 'rails_helper'

RSpec.describe Warehouse, type: :model do
  pending "add some examples to (or delete) #{__FILE__}"
end
