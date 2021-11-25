class React::ListerController < ApplicationController
  before_action :authenticate_user!
  before_action :check_walmart_credentials, except: [:approve_matches, :listing_sku ]

  def index
  end

  def inventory
  end

  def profitable_matches
  end

  def restricted_brands
  end

  def approve_matches
  end
  
  def listing_sku
  end

  private

  def check_walmart_credentials
    if !(current_user.walmart_credentials_present?)
      redirect_to profile_path(anchor: 'edit-walmart-credentials'), flash: {
        alert: "Please provide Walmart credentials to view this page!"
      }
    end
  end
end
