# == Schema Information
#
# Table name: walmart_products
#
#  id          :integer          not null, primary key
#  upc         :string(255)
#  item_id     :string(255)
#  description :string(255)
#  price       :float(24)
#  offer_count :integer
#  currency    :string(255)
#  brand       :string(255)
#  categories  :text(65535)
#  length      :float(24)
#  width       :float(24)
#  height      :float(24)
#  weight      :float(24)
#  created_at  :datetime         not null
#  updated_at  :datetime         not null
#  cost        :float(24)
#

require 'rails_helper'

RSpec.describe WalmartProduct, type: :model do
  pending "add some examples to (or delete) #{__FILE__}"
end
