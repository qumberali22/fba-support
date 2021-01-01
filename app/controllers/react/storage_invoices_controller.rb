class React::StorageInvoicesController < ApplicationController
    before_action :authenticate_user!
    before_action :authenticate_admin, only: :index
    skip_before_action :check_basic_plan

    def index
    end

    def end_user
      redirect_to root_path unless current_user.is_not_special_user?
    end
  end
