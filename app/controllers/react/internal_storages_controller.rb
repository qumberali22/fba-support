class React::InternalStoragesController < ApplicationController
    before_action :authenticate_user!

    def index
    end

    def current_user_storage      
    end
  end
  