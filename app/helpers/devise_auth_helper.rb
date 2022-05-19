# frozen_string_literal: true

# Authentication Helper to check whom does the JWT belongs to.
module DeviseAuthHelper
  def jwt_authentication_using_jwd_token!
    flash = 'invalid' if params['token'].blank?
    @token = params['token'].split('.')[1] if params['token'].present?
    data = JWT::JSON.parse(Base64.urlsafe_decode64(@token)) if @token.present?
    @token = params['token'] if @token.present?
    flash = 'invalid' if data.nil?
    @current_user = User.find_by(jti: data['jti']) if data.present?
    head(401) if flash == 'invalid'
  end
end
