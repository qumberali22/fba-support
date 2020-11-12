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

require 'rails_helper'

RSpec.describe Feed, type: :model do
  pending "add some examples to (or delete) #{__FILE__}"
end
