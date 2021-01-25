# == Schema Information
#
# Table name: quickbooks
#
#  id                         :integer          not null, primary key
#  access_token               :text(65535)
#  expires_at                 :datetime
#  refresh_token              :text(65535)
#  x_refresh_token_expires_at :datetime
#  realm_id                   :bigint
#  created_at                 :datetime         not null
#  updated_at                 :datetime         not null
#  creds_for                  :string(255)      default("default")
#

class Quickbook < ApplicationRecord
end
