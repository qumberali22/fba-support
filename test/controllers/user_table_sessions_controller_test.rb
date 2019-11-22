# == Schema Information
#
# Table name: user_table_sessions
#
#  id         :integer          not null, primary key
#  user_id    :integer
#  table_name :string(255)
#  state      :text(16777215)
#  created_at :datetime         not null
#  updated_at :datetime         not null
#
# Indexes
#
#  index_user_table_sessions_on_user_id                 (user_id)
#  index_user_table_sessions_on_user_id_and_table_name  (user_id,table_name) UNIQUE
#

require 'test_helper'

class UserTableSessionsControllerTest < ActionDispatch::IntegrationTest
  # test "the truth" do
  #   assert true
  # end
end
