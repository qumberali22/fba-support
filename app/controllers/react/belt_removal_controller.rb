class React::BeltRemovalController < ApplicationController
    before_action :authenticate_user!
    before_action :authenticate_admin, only: :scan
    def index
    end

    def scan
    end
end
