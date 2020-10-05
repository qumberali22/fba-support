# == Schema Information
#
# Table name: asin_with_costs
#
#  id            :integer          not null, primary key
#  order_id      :string(255)
#  vendorasin_id :integer
#  cost          :float(24)
#  created_at    :datetime         not null
#  updated_at    :datetime         not null
#
# Indexes
#
#  index_asin_with_costs_on_vendorasin_id  (vendorasin_id)
#

class AsinWithCost < ApplicationRecord
  belongs_to :vendorasin

  def as_json(options = {})
    super.except("created_at, updated_at").tap do |hash|
      hash["vendorasin"] = vendorasin
    end
  end

end
