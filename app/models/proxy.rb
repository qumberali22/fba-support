# == Schema Information
#
# Table name: proxies
#
#  id         :integer          not null, primary key
#  ip         :string(255)
#  port       :integer
#  proxies    :string(255)
#  user       :string(255)
#  password   :string(255)
#  created_at :datetime         not null
#  updated_at :datetime         not null
#

class Proxy < ApplicationRecord
end
