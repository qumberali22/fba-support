class React::ProfitCalculationManagersController < ApplicationController
    before_action :authenticate_user!
    before_action :authenticate_affiliate_manager_or_owner
    skip_before_action :check_basic_plan

    def dashboard
    end

    def invoices
    end
  end
  