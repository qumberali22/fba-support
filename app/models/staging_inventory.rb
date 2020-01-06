# == Schema Information
#
# Table name: staging_inventories
#
#  id             :integer          not null, primary key
#  stageable_id   :bigint
#  stageable_type :string(255)
#  quantity       :integer          default(0)
#  created_at     :datetime         not null
#  updated_at     :datetime         not null
#  vendoritem_id  :integer
#
# Indexes
#
#  index_staging_inventories_on_stageable_type_and_stageable_id  (stageable_type,stageable_id)
#  index_staging_inventories_on_vendoritem_id                    (vendoritem_id)
#

class StagingInventory < ApplicationRecord
  belongs_to :stageable, polymorphic: true
  belongs_to :vendoritem

  def as_json(attrs = {})
    {
      stageable_object: stageable
    }
  end

end
