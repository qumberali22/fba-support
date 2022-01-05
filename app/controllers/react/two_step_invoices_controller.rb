class React::TwoStepInvoicesController < ApplicationController
    before_action :authenticate_user!
    before_action :authenticate_user_should_not_be_a_worker, only: [:index]

    def index
        redirect_to root_path unless current_user.is_not_special_user?
    end

  end
