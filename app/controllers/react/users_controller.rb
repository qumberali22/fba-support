class React::UsersController < ApplicationController
    before_action :authenticate_user!
    before_action :authenticate_user_shold_not_be_a_worker, only: [:index]

    def index
    end
  end
