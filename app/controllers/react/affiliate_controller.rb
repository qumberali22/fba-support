class React::AffiliateController < ApplicationController
  before_action :authenticate_user!
  before_action :authenticate_affiliate_manager_or_owner, except: [:dashboard]
  before_action :authenticate_master_shipment_enabled, only: [:account_settings]
  skip_before_action :check_basic_plan

  def index
  end

  def dashboard
  end

  def account_settings
  end

  private

  def authenticate_master_shipment_enabled
    redirect_to react_catalog_jobs_path, notice: "You are not allowed to do this action" unless current_user && current_user.master_shipment_enabled
  end
end
