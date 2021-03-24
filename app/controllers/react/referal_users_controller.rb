class React::ReferalUsersController < ApplicationController
  skip_before_action :check_basic_plan

  before_action :authenticate_user!
  def index
  end
end
