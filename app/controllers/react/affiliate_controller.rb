class React::AffiliateController < ApplicationController
  before_action :authenticate_user!
  before_action :authenticate_affiliate_manager_or_owner
  skip_before_action :check_basic_plan

  def index
  end

  def dashboard
  end

  def account_settings
  end

end
