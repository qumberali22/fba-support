class React::PaymentsController < ApplicationController
  before_action :authenticate_user!
  skip_before_action :check_mws_keys
  layout 'contact', only: [:card_information]

  def index
  end

  def card_information
    if current_user.stripe_subscription_id.present?
      redirect_to profile_path, flash: {
        notice: "Your account is already subscribed!"
      }
    end
  end
end
