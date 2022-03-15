class React::InvoicesController < ApplicationController
  before_action :authenticate_user!
  before_action :authenticate_admin, only: [:index, :settings, :two_step_master_invoices]
  before_action :authenticate_user_should_not_be_a_worker, only: [:two_step_invoices]
  skip_before_action :check_basic_plan

  def index
  end

  def two_step_invoices
    redirect_to root_path unless current_user.is_not_special_user?
  end

  def two_step_master_invoices
  end

  def settings
  end
end
