# frozen_string_literal: true

# Authentication Helper to check whom does the JWT belongs to.
module DeviseAuthHelper
  def jwt_authentication_using_jwd_token!
    @token = params['token'] if @token.blank?
    data = JWT::JSON.parse(Base64.urlsafe_decode64(@token.split('.')[1]))
    return @current_user = User.find_by(jti: data['jti']) if data['jti'].present?

    nil
  end
end
