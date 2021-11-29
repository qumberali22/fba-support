class React::RepriceController < ApplicationController
  before_action :authenticate_user!
  before_action :check_user_sync_status, except: :user_guide
  before_action :check_data_synced, only: :user_guide
  before_action :authenticate_user_should_not_be_a_warehouse_worker
  before_action :authenticate_user_should_not_be_a_owner, except: [:user_guide, :repricing_dashboard]

  def user_guide
  end

  def walk_through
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

  def check_user_sync_status
    if !(@is_repricer_data_synced)
      redirect_to react_reprice_user_guide_path
    end
  end

  def check_data_synced
    if @is_repricer_data_synced
      redirect_to react_reprice_dashboard_path
    end
  end
end
