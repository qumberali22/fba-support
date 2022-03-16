module DeviseAuthHelper
  def jwt_authentication_using_jwd_token!    
      data = JWT::JSON.parse(Base64.urlsafe_decode64(params['token'].split('.')[1]))
      @for_hidding_side_and_top_bar = true
      @token = params['token'] if @token.blank?
      if data["jti"].present?
        @current_user = User.find_by(jti: data["jti"])
      else
        return nil
      end
  end
end