class React::UserRemovalsController < ApplicationController
    before_action :authenticate_user!
    skip_before_action :check_basic_plan
    before_action :authenticate_user_should_not_be_a_warehouse_worker, only: [:index]

    def index
    end
  end
