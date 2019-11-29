class React::ReceivedRemovalOrdersController < ApplicationController
    before_action :authenticate_user!
    before_action :authenticate_admin, only: :index
  
    def index
    end
  end
  