class Api::ApiController < ApplicationController
  # protect_from_forgery
  # skip_before_action :verify_authenticity_token

  # before_filter :user_authenticated?

  respond_to :json

end
