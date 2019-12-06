class React::PaymentsController < ApplicationController
    before_action :authenticate_user!
  
    def index
    end
  end
  