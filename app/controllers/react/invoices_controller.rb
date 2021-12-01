class React::InvoicesController < ApplicationController
  before_action :authenticate_user!
  before_action :authenticate_admin, only: [:index, :settings]
  skip_before_action :check_basic_plan

  def index
  end

  def settings
  end
end
