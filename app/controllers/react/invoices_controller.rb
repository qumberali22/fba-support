class React::InvoicesController < ApplicationController
  before_action :authenticate_user!
  before_action :authenticate_admin, only: :index

  def index
  end

  def settings
  end

  def test
  end
end
