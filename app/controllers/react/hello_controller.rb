class React::HelloController < ApplicationController
  before_action :authenticate_user!
  
  def index
  end

end