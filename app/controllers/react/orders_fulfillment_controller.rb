class React::OrdersFulfillmentController < ApplicationController
    before_action :authenticate_user!
    before_action :authenticate_is_owner_warehouse

    def index
    end

  end
