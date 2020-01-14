class React::SubscriptionInvoicesController < ApplicationController
    before_action :authenticate_user!
    skip_before_action :check_mws_keys, only: :index

    def index
    end
  end
