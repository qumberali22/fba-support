class React::VendorsController < ApplicationController
    before_action :authenticate_user!
    before_action :authenticate_user_should_not_be_a_warehouse_worker
    skip_before_action :check_basic_plan

    def index
    end
  end
