class React::FbaRemovalShipmentsController < ApplicationController
  before_action :authenticate_user!
  skip_before_action :check_basic_plan
  before_action :authenticate_admin, only: :search

  def index
  end

  def details
  end

  def show
  end

  def search
  end
end
