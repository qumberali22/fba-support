# == Schema Information
#
# Table name: distro_histories
#
#  id                  :integer          not null, primary key
#  action_time         :datetime
#  action_type         :string(255)
#  pending_po_index_id :integer
#  credit              :text(65535)
#  charged_amount      :text(65535)
#  created_at          :datetime         not null
#  updated_at          :datetime         not null
#
# Indexes
#
#  index_distro_histories_on_pending_po_index_id  (pending_po_index_id)
#

class DistroHistory < ApplicationRecord
end
