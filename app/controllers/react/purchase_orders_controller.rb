class React::PurchaseOrdersController < ApplicationController
    before_action :authenticate_user!
  
    def pending_po_indices
    end
  end
  