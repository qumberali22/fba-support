class React::UserRemovalInvoicesController < ApplicationController
  before_action :authenticate_user!

  def index
    redirect_to root_path unless current_user.is_not_special_user?
  end
end
