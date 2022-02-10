# == Schema Information
#
# Table name: visitors
#
#  id         :integer          not null, primary key
#  user_name  :string(255)
#  email      :string(255)
#  created_at :datetime         not null
#  updated_at :datetime         not null
#

class Visitor < ApplicationRecord

  validates :user_name, presence: true
  validates :email, presence: true, uniqueness: true
  validates_format_of :email, with: Devise::email_regexp
  after_create :send_email
  def send_email
    UserMailer.new_visitor_email(user_name, email, created_at).deliver_now
  end
end
