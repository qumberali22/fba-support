class React::ChargeClientController < ApplicationController
  before_action :authenticate_user!
  before_action :authenticate_po_owner
    def index
    end

    def authenticate_po_owner
      pending_po = PendingPoIndex.find_by(id: params[:id])
      redirect_to react_catalogs_path, notice: "Page not found!" unless pending_po.vendor.user_id == current_user.id
    end

  end
