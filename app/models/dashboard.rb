class Dashboard < ApplicationRecord
  belongs_to :user
  validates_uniqueness_of :dashboard_date, scope: %i[user_id warehouse_id]
end
