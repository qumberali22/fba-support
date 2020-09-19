class React::AllOrdersController < ApplicationController
    before_action :authenticate_user!
    before_action :authenticate_owner, only: [:index]

    def index
    end

    def show
    end
end