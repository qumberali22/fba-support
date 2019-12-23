class React::PaymentsController < ApplicationController
    before_action :authenticate_user!
    skip_before_action :check_mws_keys, only: :card_information
    layout 'contact', only: [:card_information]
    
    def index
    end

    def card_information

    end
  end
