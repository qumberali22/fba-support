module Api::V2::LocationsHelper

  def users_hash(usesr)
    @users.map{|user| {id: user.id, full_name: user.full_name}}.reject{|data| data[:full_name].blank?}
  end
end
