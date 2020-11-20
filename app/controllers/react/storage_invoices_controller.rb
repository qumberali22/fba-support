class React::StorageInvoicesController < ApplicationController
    before_action :authenticate_user!
    before_action :authenticate_admin, only: :index
    skip_before_action :check_basic_plan

    def index
    end

    def end_user
    end
  end
