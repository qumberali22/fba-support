class Api::V2::UsersController < ActionController::API
  before_action :authenticate_user!

  def index
    if current_user.admin?
      @users = User.all
      response = {
        users: @users
      }
    else
      response = {
        status: 404,
        message: "You are not allowed to do this action",
        users: []
      }
    end
    render json: response
  end
end
