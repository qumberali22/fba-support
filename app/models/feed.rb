# == Schema Information
#
# Table name: feeds
#
#  id         :integer          not null, primary key
#  name       :string(255)      not null
#  amazon_id  :string(255)      default(""), not null
#  mail_to    :string(255)      default(""), not null
#  status     :string(255)      default("processing")
#  created_at :datetime         not null
#  updated_at :datetime         not null
#  vendor_id  :integer
#
# Indexes
#
#  index_feeds_on_vendor_id  (vendor_id)
#

class Feed < ApplicationRecord
  belongs_to :vendor

  has_many :pos

  before_save :check_pending_feed

  def as_json
    super.except("created_at", "updated_at").tap do |hash|
      if option[:all_fields]
        hash[:pos] = pos
      end
    end
  end

  def check_pending_feed
    last_feed = Feed.where(vendor_id: vendor_id).last
    if last_feed != nil && last_feed.status == 'processing'
      self.errors[:base] << "Your last Feed is in process, you can not place another one."
      throw :abort
    end
  end

end
