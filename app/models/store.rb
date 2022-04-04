# == Schema Information
#
# Table name: stores
#
#  id            :integer          not null, primary key
#  name          :string(255)
#  user_id       :integer
#  refresh_token :text(65535)
#  created_at    :datetime         not null
#  updated_at    :datetime         not null
#  aws_region    :string(255)
#
# Indexes
#
#  index_stores_on_user_id  (user_id)
#

class Store < ApplicationRecord
  belongs_to :user
  has_many :amz_marketplaces
end
