class React::IncommingPosController < ApplicationController
  before_action :authenticate_user!
  before_action :authenticate_user_should_not_be_a_worker

  def index
  end
end