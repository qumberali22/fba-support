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

class Warehouse < ApplicationRecord
  belongs_to :user
  has_many :pending_po_indices
  has_many :workers, class_name: "User", foreign_key: "warehouse_id"
  scope :owner_warehouses, -> {where(owner_warehouse: true)}

  validates_uniqueness_of :title, :address_line_1
end
