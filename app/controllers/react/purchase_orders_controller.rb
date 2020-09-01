class React::PurchaseOrdersController < ApplicationController
    before_action :authenticate_user!
  
    def pending_po_indices
    end

    def pending_pos
    end

    def new_purchase_order
    end

    def purchase_order_detail
    end

    def po_invoices
    end

    def bulk_shipment
    end
  end
  