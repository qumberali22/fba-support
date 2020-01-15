class React::AffiliateController < ApplicationController
    before_action :authenticate_user!
    before_action :authenticate_affiliate_manager
  
    def index
    end

    def dashboard
    end

  end
  