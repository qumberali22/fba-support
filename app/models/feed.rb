# == Schema Information
#
# Table name: feeds
#
#  id            :integer          not null, primary key
#  name          :string(255)      not null
#  amazon_id     :string(255)      default(""), not null
#  mail_to       :string(255)      default(""), not null
#  status        :string(255)      default("processing")
#  created_at    :datetime         not null
#  updated_at    :datetime         not null
#  vendor_id     :integer
#  error_message :string(255)      default("")
#
# Indexes
#
#  index_feeds_on_vendor_id  (vendor_id)
#

class Feed < ApplicationRecord
  belongs_to :vendor
  has_many :pos

  validates :mail_to, presence: true
  validates :name, presence: true, uniqueness: true
  before_destroy :discard_pos
  def as_json
    super.except("created_at", "updated_at").tap do |hash|
      hash[:pos] = pos
    end
  end

  def errored?
    status == 'errored'
  end

  def discard_pos
    pos.update_all(feed_id: nil)
  end

end
