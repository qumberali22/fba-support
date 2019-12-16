class React::AdminUsersController < ApplicationController
    before_action :authenticate_user!
    before_action :authenticate_owner
  
    def index
    end
  end
  