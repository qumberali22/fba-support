# == Schema Information
#
# Table name: removal_invoices
#
#  id            :integer          not null, primary key
#  name          :string(255)
#  user_id       :integer
#  status        :string(255)
#  month         :string(255)
#  created_at    :datetime         not null
#  updated_at    :datetime         not null
#  approval_date :datetime
#  paid_at       :datetime
#  year          :string(255)
#
# Indexes
#
#  index_removal_invoices_on_user_id  (user_id)
#

class RemovalInvoice < ApplicationRecord
  belongs_to :user
  has_many :removal_box_invoices
  
  def as_json(option={})
    super.tap do |hash|
      hash[:removal_box_invoices] = removal_box_invoices
      hash[:user_name] = user.full_name
    end
  end

  def generate_removal_invoice_name
    "Removal Invoice - #{user.first_name} - #{month}/#{Date.today.year}"
  end

end
