class React::ChargeClientController < ApplicationController
  before_action :authenticate_user!
  before_action :authenticate_po_owner
    def index
    end

    def authenticate_po_owner
      pending_po_index = PendingPoIndex.find_by(id: params[:id])
      redirect_to react_catalogs_path, notice: "Page not found!" unless pending_po_index.vendor.user_id == current_user.id || current_user.id == pending_po_index.distro_user_id
    end

  end
