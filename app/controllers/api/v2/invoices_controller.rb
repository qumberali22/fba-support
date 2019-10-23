class Api::V2::InvoicesController < ActionController::API
  def index
    invoices = ShipmentInvoice.all
    total_invoices = invoices.count
    invoices = invoices.page(params[:page] || 1).per(params[:per_page] || 10)
    render json: {
      invoices: invoices,
      total_records: total_invoices
    }
  end

  def show
    @shipment_invoice = ShipmentInvoice.find_by(id: params[:id])
    render json: {
      shipment_invoice: @shipment_invoice.as_json,
      shipment_invoice_items: @shipment_invoice.shipment_invoice_items.as_json
    }
  end
end
