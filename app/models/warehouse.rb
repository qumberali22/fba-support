# == Schema Information
#
# Table name: warehouses
#
#  id                :integer          not null, primary key
#  name              :string(255)
#  address_line_1    :string(255)
#  address_line_2    :string(255)
#  city              :string(255)
#  created_at        :datetime         not null
#  updated_at        :datetime         not null
#  user_id           :integer
#  zipcode           :string(255)
#  state_or_province :string(255)
#  owner_warehouse   :boolean          default(FALSE)
#

class Warehouse < ApplicationRecord
  belongs_to :user
  has_many :pending_po_indices

  validates_uniqueness_of :name
end
