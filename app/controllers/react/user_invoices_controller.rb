class React::UserInvoicesController < ApplicationController
    before_action :authenticate_user!
    skip_before_action :check_basic_plan, only: :index
    before_action :authenticate_user_should_not_be_a_warehouse_worker, only: [:index]

    def index
      redirect_to root_path unless current_user.is_not_special_user?
    end
  end
