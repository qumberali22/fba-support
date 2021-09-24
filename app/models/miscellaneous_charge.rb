# frozen_string_literal: true

# == Schema Information
#
#  id                   :integer          not null, primary key
#  user_id              :integer
#  amount               :decimal(11, 2)   default(0.0)
#  charged_at           :datetime
#  channel              :string           default('FBA')
#  created_at           :datetime         not null
#  updated_at           :datetime         not null

class MiscellaneousCharge < ApplicationRecord
  belongs_to :user
end
