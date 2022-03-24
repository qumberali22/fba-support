class React::ReferalUsersController < ApplicationController
  skip_before_action :check_mws_keys, :check_basic_plan, :check_company

  before_action :authenticate_user!
  def index
  end
end
