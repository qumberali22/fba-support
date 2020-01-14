class React::StorageInvoicesController < ApplicationController
    before_action :authenticate_user!
    before_action :authenticate_admin, only: :index

    def index
    end

    def end_user
    end
  end
