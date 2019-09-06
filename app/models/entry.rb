# == Schema Information
#
# Table name: entries
#
#  id            :integer          not null, primary key
#  id_type       :string(255)      default("ASIN")
#  id_value      :string(255)
#  title         :string(255)
#  description   :string(255)
#  vendorasin_id :integer
#  status        :string(255)      default("processing")
#  created_at    :datetime         not null
#  updated_at    :datetime         not null
#

class Entry < ApplicationRecord
  has_many :file_upload_entries
  has_many :file_uploads, through: :file_upload_entries

  belongs_to :vendorasin
end
