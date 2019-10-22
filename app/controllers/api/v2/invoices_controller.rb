class Api::V2::InvoicesController < ActionController::API
  def index
    invoices = ShipCusInvoice.all
    total_invoices = invoices.count
    invoices = invoices.page(params[:page] || 1).per(params[:per_page] || 10).joins(inbound_shipment: [{inbound_shipment_items: :pending_po}, :user]).includes(inbound_shipment: [{inbound_shipment_items: :pending_po}, :user])
    render json: {
      invoices: invoices.as_json(
        include: [inbound_shipment: {
          methods: [:sku_count, :ship_qty, :ship_cost],
          include: [:inbound_shipment_items, user: {methods: :full_name}],
        }]
      ),
      total_records: total_invoices
    }
  end

  def show
    @shipment_invoice = ShipCusInvoice.find_by(id: params[:id])
    render json: {
      invoice: @shipment_invoice.as_json
    }
  end
end
