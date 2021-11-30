class React::PaymentsController < ApplicationController
  before_action :authenticate_user!
  skip_before_action :check_mws_keys, :check_basic_plan, :check_company
  before_action :authenticate_user_shold_not_be_a_worker, only: [:index]
  layout 'contact', only: [:card_information]

  def index
  end

  def card_information
    #LmsLifterManagementWorker.perform_async(current_user.id)
  end
end
