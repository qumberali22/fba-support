# frozen_string_literal: true

# helper for returing data for user
module UsersHelper
  def users_hash(users)
    users.map { |user| { id: user.id, full_name: user.full_name, email: user.email } }
         .reject { |data| data[:full_name].blank? }
  end
end
