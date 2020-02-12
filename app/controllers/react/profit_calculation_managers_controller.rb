class React::ProfitCalculationManagersController < ApplicationController
    before_action :authenticate_user!
    before_action :authenticate_affiliate_manager_or_owner  

    def index
    end
  end
  