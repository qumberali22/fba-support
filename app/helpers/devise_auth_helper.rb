# frozen_string_literal: true

# Authentication Helper to check whom does the JWT belongs to.
module DeviseAuthHelper
  def jwt_authentication_using_jwd_token!
    flash = nil if params['token'].blank?
    @token = params['token'].split('.')[1]
    data = JWT::JSON.parse(Base64.urlsafe_decode64(@token)) if @token.present?
    flash = nil if data.try('jti').blank?
    render template: "devise/authentication_error" if flash.nil?
    return if flash.nil?
    return @current_user = User.find_by(jti: data['jti'])
  end
end
