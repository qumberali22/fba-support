class React::RepriceController < ApplicationController
  before_action :authenticate_user!
  # before_action :authenticate_daily_distro_admin

  def user_guide
  end

  def repricing_dashboard
  end

  def repricing_strategy_listing
  end

  def repricing_add_strategy
  end

  def repricing_products_listing
  end

  def repricing_price_history
  end

  def repricing_settings
  end


  private

  def authenticate_daily_distro_admin
    redirect_to react_catalog_jobs_path, flash: {warning: "Sorry you do not have access to this page!"} unless current_user.is_owner_repricer?
  end
end
