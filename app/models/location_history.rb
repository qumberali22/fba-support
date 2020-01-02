# == Schema Information
#
# Table name: location_histories
#
#  id                 :integer          not null, primary key
#  user_id            :integer
#  location_id        :integer
#  start_time         :datetime
#  end_time           :datetime
#  created_at         :datetime         not null
#  updated_at         :datetime         not null
#  storage_invoice_id :integer
#
# Indexes
#
#  index_location_histories_on_location_id         (location_id)
#  index_location_histories_on_storage_invoice_id  (storage_invoice_id)
#  index_location_histories_on_user_id             (user_id)
#

class LocationHistory < ApplicationRecord
  belongs_to :location
  belongs_to :user
  belongs_to :storage_invoice
  before_create :set_start_time

  def set_start_time
    self.start_time = Time.now
  end
end
