# == Schema Information
#
# Table name: warehouses
#
#  id             :integer          not null, primary key
#  name           :string(255)
#  address_line_1 :string(255)
#  address_line_2 :string(255)
#  city           :string(255)
#  state          :string(255)
#  postal_code    :string(255)
#  created_at     :datetime         not null
#  updated_at     :datetime         not null
#

class Warehouse < ApplicationRecord
  has_many :users
  has_many :pending_po_indices

  validates_uniqueness_of :name
end
