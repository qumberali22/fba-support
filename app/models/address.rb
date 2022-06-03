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

class Address < ApplicationRecord
  belongs_to :addressable, polymorphic: true, optional: true
  validates :address_line_1, :city, :state_or_province, presence: true
  validates_uniqueness_of :title, :address_line_1, scope: [:addressable_type, :addressable_id]
  validates_uniqueness_of :title, scope: [:addressable_type, :addressable_id]

  after_save :manage_default_address
  after_destroy :assign_default_address

  scope :owner_addresses, -> {where(addressable_type: "Company", owner_address: true)}

  def manage_default_address
    return unless default_address
    owner.addresses.where(addressable_type: addressable_type).where.not(id: id).update_all(default_address: false)
  end

  def assign_default_address
    return if !(default_address)
    current_address = owner.addresses.where.not(id: id).first
    current_address.update(default_address: true) if current_address
  end

  def owner
    addressable
  end

  def pending_po_indices
    PendingPoIndex.where('company_address_id = :address_id OR vendor_address_id = :address_id', address_id: id)
  end

  def warehouse_address
    if [title, address_line_1, city, state_or_province, zipcode, country].all?
      {
        name: title,
        address_line1: address_line_1,
        address_line2: address_line_2,
        city: city,
        state_or_province_code: formatted_state_code,
        postal_code: zipcode,
        country_code: country
      }
    else
      {
        name: "Sales.support Prep & Pack",
        address_line1: "36-16 29th street",
        address_line2: "",
        city: "Long Island City",
        state_or_province_code: "NY",
        postal_code: "11106",
        country_code: "US"
      }
    end
  end

  def warehouse_address_for_internal_storage(warehouse_id)
    if [title, address_line_1, city, state_or_province, zipcode, country].all?
      {
        name: title,
        address_line1: address_line_1,
        address_line2: address_line_2,
        city: city,
        state_or_province_code: formatted_state_code,
        postal_code: zipcode,
        country_code: country,
        warehouse_id: warehouse_id
      }
    end
  end

  def formatted_state_code
    state_or_province.present? ? state_or_province.gsub(/[a-z]+/, "").gsub(" ", "") : ""
  end

  def as_json(opts = {})
    address_ids = opts[:ids] || []
    super.tap do |hash|
      hash[:affiliate_address] = address_ids.include?(id) && !(owner_address)
      if self.addressable_type == 'Company'
        hash[:deleteable] = PendingPoIndex.where(company_address_id: self.id).count.zero?
      else
        hash[:deleteable] = PendingPoIndex.where(vendor_address_id: self.id).count.zero?
      end
    end
  end
end
