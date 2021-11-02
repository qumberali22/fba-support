# frozen_string_literal: true

# == Schema Information
#
# Table name: miscellaneous_charges
#
#  id          :integer          not null, primary key
#  amount      :decimal(11, 2)   default(0.0)
#  charged_at  :datetime
#  channel     :string(255)      default("FBA")
#  description :text(65535)
#  user_id     :integer
#  created_at  :datetime         not null
#  updated_at  :datetime         not null
#
# Indexes
#
#  index_miscellaneous_charges_on_user_id  (user_id)
#

class MiscellaneousCharge < ApplicationRecord
  belongs_to :user
end
