# == Schema Information
#
# Table name: qb_accounts
#
#  id          :integer          not null, primary key
#  name        :string(255)
#  customer_id :string(255)
#  source_id   :string(255)
#  source_type :string(255)
#  user_id     :integer
#  created_at  :datetime         not null
#  updated_at  :datetime         not null
#
# Indexes
#
#  index_qb_accounts_on_user_id  (user_id)
#

class QbAccount < ApplicationRecord
  belongs_to :user
end
