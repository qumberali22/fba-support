class React::ListerController < ApplicationController
  before_action :authenticate_user!
  before_action :check_walmart_url, only: :profitable_matches
  def index
  end

  def inventory
  end

  def profitable_matches
  end

  private

  def check_walmart_url
    if !(current_user.admin?)
      redirect_to profile_path, flash: {
        error: "You are not authorized to view this page!"
      }
      return
    end
    if !(current_user.walmart_credentials_present?)
      redirect_to profile_path, flash: {
        alert: "Please provide Walmart credentials to view this page!"
      }
    end
  end
end
