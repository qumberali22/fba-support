class React::CustomerInvoicesController < ApplicationController
    before_action :authenticate_user!
  
    def index
    end
  
    def show
      @invoices = current_user.seller_skus.limit(20)
      render json: @invoices
    end
  end
  