class React::SalesController < ApplicationController
  before_action :authenticate_user!
  before_action :authenticate_user_should_not_be_a_warehouse_worker, only: [:index]

  def index
  end

  def show
    @sales = current_user.seller_skus.limit(20)
    render json: @sales
  end
end
