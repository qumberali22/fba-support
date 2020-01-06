# == Schema Information
#
# Table name: storage_invoices
#
#  id            :integer          not null, primary key
#  name          :string(255)
#  user_id       :integer
#  status        :string(255)
#  month         :string(255)
#  year          :string(255)
#  approval_date :datetime
#  paid_at       :datetime
#  created_at    :datetime         not null
#  updated_at    :datetime         not null
#
# Indexes
#
#  index_storage_invoices_on_user_id  (user_id)
#

require 'rails_helper'

RSpec.describe StorageInvoice, type: :model do
  pending "add some examples to (or delete) #{__FILE__}"
end
