# == Schema Information
#
# Table name: distro_histories
#
#  id                  :integer          not null, primary key
#  action_time         :datetime
#  action_type         :string(255)
#  pending_po_index_id :integer
#  credit              :float(24)        default(0.0)
#  credit_used         :float(24)        default(0.0)
#  amount              :float(24)        default(0.0)
#  created_at          :datetime         not null
#  updated_at          :datetime         not null
#  source              :string(255)
#  note                :text(65535)
#  charge_by_qb        :float(24)
#  credit_before       :float(24)
#  reason              :text(65535)
#
# Indexes
#
#  index_distro_histories_on_pending_po_index_id  (pending_po_index_id)
#

class DistroHistory < ApplicationRecord
  belongs_to :pending_po_index

  def as_json(opt = {})
    super.except("updated_at").tap do |hash|
      hash[:po_name] = pending_po_index&.formatted_po_name()
    end
  end

end
