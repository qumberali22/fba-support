module UsersHelper
  def users_hash(users)
    users.map{|user| {id: user.id, full_name: user.full_name, email: user.email, logo: user.company.logo}}.reject{|data| data[:full_name].blank?}
  end
end
