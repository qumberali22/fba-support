class LmsLifterService
  def initialize(user)
    @user = user
    possibilities = [('A'..'Z'), (1..9)].map(&:to_a).flatten
    @password_random_str = (0...12).map { possibilities[rand(possibilities.length)] }.join
  end

  def generate_membership
    response = HTTParty.post(
      'https://developer.lifterlms.com/wp-json/llms/v1/students',
      data: {
        "email": @user.email,
        "username": @user.user_name,
        "password": @password_random_str,
        "description": "something somewhere somewhat super.",
        "registered_date":  @user.created_at.strftime("%Y-%m-%d %H:%M:%S"),
        "first_name": @user.first_name,
        "last_name": @user.last_name,
        "nickname": @user.first_name,
        "name": @user.full_name,
        "roles": [
          "student"
        ]
      },
      headers: {
        'Content-Type' => 'application/json',
      }
    )
    return response
  end

  def authenticate

  end
end
