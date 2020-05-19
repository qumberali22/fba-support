class React::InboundFlowController < ApplicationController
  before_action :authenticate_user!
  # before_action :authenticate_admin, only: :index

  def index
  end

  def combine
  end

  def settings
  end
end
