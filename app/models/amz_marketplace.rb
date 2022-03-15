# == Schema Information
#
# Table name: amz_marketplaces
#
#  id             :integer          not null, primary key
#  marketplace_id :string(255)
#  store_id       :integer
#  created_at     :datetime         not null
#  updated_at     :datetime         not null
#
# Indexes
#
#  index_amz_marketplaces_on_store_id  (store_id)
#

class AmzMarketplace < ApplicationRecord
  belongs_to :store
end
