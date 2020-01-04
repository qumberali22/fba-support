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
#
# Indexes
#
#  index_staging_inventories_on_stageable_type_and_stageable_id  (stageable_type,stageable_id)
#

class StagingInventory < ApplicationRecord
  belongs_to :stageable, polymorphic: true

  def as_json(attrs = {})
    {
      id: id,
      stageable_object: stageable,
      stageable_type: stageable_type,
      quantity: quantity
    }
  end

end
