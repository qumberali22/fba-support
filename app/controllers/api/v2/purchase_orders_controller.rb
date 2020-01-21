class Api::V2::PurchaseOrdersController < ActionController::API
  before_action :authenticate_user! unless Rails.env.development?

  def index

  end

  def vendors_with_pos
    vendors = current_user.vendors.where(id: current_user.pos.joins(:vendoritem).pluck("vendoritems.vendor_id"))
    vendors = vendors.includes({pos: {vendoritem: [:vendorasin, :seller_sku, {vendor: :warehouse_vendor}]}})
    render json:
    {
      aaData: vendors.page(params[:page] || 1).per(params[:per] || 10).as_json(
        methods: [:po_order_costs, :po_order_skus, :po_order_qty, :po_order_profit],
        include: [{pos: {include: {vendoritem: {include: [:vendorasin, :seller_sku, vendor: {include: :warehouse_vendor}]}}}}]
      )
    }
  end

  def list_pending
    
  end

  def update

  end

  def destroy

  end

  def send_pending

  end

  def pending

  end

  def method_name

  end

  def current_user
    User.find(8)
  end
end
