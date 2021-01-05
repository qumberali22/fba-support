class React::PaymentsController < ApplicationController
  before_action :authenticate_user!
  skip_before_action :check_mws_keys, :check_basic_plan, :check_company
  layout 'contact', only: [:card_information]

  def index
    redirect_to react_catalog_jobs_path if current_user.worker?
  end

  def card_information
    #LmsLifterManagementWorker.perform_async(current_user.id)
  end
end
