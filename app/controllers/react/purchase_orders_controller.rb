class React::PurchaseOrdersController < ApplicationController
    before_action :authenticate_user!
    before_action :authenticate_distro_user, only: [:combined_orders, :journal]
    before_action :authenticate_owner, only: [:po_invoices, :invoices]
    skip_before_action :check_basic_plan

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

    def combined_orders
    end

    def journal
    end

    def invoices
    end

  end
