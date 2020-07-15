class React::CatalogJobsController < ApplicationController
  before_action :authenticate_user!
  skip_before_action :check_basic_plan
  def index
  end

  def show
    @products = current_user.seller_skus.limit(20)
    render json: @products
  end

  def create
    puts 'COMING IN THE CREATE METHOD'
  end

end
