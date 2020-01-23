class Api::V2::PurchaseOrdersController < ActionController::API
  before_action :authenticate_user! unless Rails.env.development?

  def index

  end

  def vendors_with_pos
    vendors = current_user.vendors.where(id: current_user.pos.joins(:vendoritem).pluck("vendoritems.vendor_id").uniq)
    render json:
    {
      vendors: vendors.page(params[:page] || 1).per(params[:per] || 10).as_json(
        methods: [:po_order_costs, :po_order_skus, :po_order_qty, :po_order_profit],
        include: [{pos: {include: {vendoritem: {include: [:vendorasin, :seller_sku, vendor: {include: :warehouse_vendor}]}}}}]
      ),
      total_records: vendors.count
    }
  end

  def by_vendor
    @vendor = Vendor.find_by(id: params[:id])
    pos = Po.joins(vendoritem: :vendorasin).where("vendoritems.vendor_id =?", @vendor.id).joins("LEFT JOIN seller_skus ON vendoritems.seller_sku_id = seller_skus.id")
    render json: {
      purchase_orders: pos.page(params[:page] || 1).per(params[:per] || 10).includes(vendoritem: [:seller_sku,:vendor, :vendorasin]),
      company_addresses: @vendor.user.try(:company).try(:addresses),
      vendor_addresses: @vendor.addresses,
      vendor: @vendor.as_json,
      total_records: pos.count
    }
  end

  def edit_item
    purchase_order = Po.find_by(id: params[:id])
    if purchase_order.vendoritem.nil?
      render json: {
        success: false,
        message: "Item not found!"
      }
      return
    else
      vendor_item = purchase_order.vendoritem
      if vendor_item.update(vendor_item_params)
        response = {
          success: true,
          message: "Item Updated"
        }
      else
        response = {
          success: false,
          message: vendoritem.errors.full_messages
        }
      end
      render json: response
    end
  end

  def multi_delete
    purchase_orders = Po.where(id: params[:po_ids])
    purchase_order.destroy_all
    render json: {
      success: true
    }
  end

  def refresh
    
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
