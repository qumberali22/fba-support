class React::SubscriptionInvoicesController < ApplicationController
    before_action :authenticate_user!
    skip_before_action :check_mws_keys, :check_company, only: :index
    skip_before_action :check_basic_plan, only: :index
    before_action :authenticate_user_should_not_be_a_warehouse_worker, only: [:index]

    def index
    end
  end
