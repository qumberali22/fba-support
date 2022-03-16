class React::InvoicesController < ApplicationController
  before_action :authenticate_user!
  before_action :authenticate_admin, only: %i[two_step_master_invoices]
  before_action :authenticate_master_shipment_enabled, only: %i[index settings]
  before_action :authenticate_user_should_not_be_a_worker, only: %i[two_step_invoices]
  skip_before_action :check_basic_plan

  def index() end

  def two_step_invoices
    redirect_to root_path unless current_user.is_not_special_user?
  end

  def two_step_master_invoices() end

  def settings() end

  private

  def authenticate_master_shipment_enabled
    redirect_to react_catalog_jobs_path, notice: 'You are not allowed to do this action' unless current_user.admin? || current_user.master_shipment_enabled
  end
end
