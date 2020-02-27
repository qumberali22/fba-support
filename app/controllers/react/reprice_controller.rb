class React::RepriceController < ApplicationController
  before_action :authenticate_user!

  def index
  end

  # def show
  #   @sales = current_user.seller_skus.limit(20)
  #   render json: @sales
  # end
end
