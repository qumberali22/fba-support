class React::UserRemovalsController < ApplicationController
    before_action :authenticate_user!
    skip_before_action :check_basic_plan

    def index
    end
  end
