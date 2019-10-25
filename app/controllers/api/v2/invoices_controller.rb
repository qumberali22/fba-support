class Api::V2::InvoicesController < ActionController::API
  def index
    @invoices = ShipmentInvoice.joins(:shipment_invoice_items)
    filter_records
    total_invoices = @invoices.count
    @invoices = @invoices.page(params[:page] || 1).per(params[:per_page] || 10)
    render json: {
      invoices: @invoices,
      total_records: total_invoices
    }
  end

  def show
    @shipment_invoice = ShipmentInvoice.find_by(id: params[:id])
    @shipment_invoice_items = @shipment_invoice.shipment_invoice_items
    filter_invoice_items_records
    render json: {
      shipment_invoice: @shipment_invoice.as_json,
      shipment_invoice_items: @shipment_invoice_items.as_json
    }
  end

  def filter_records
    params[:filters_hash] = JSON.parse(params[:filters_hash])
    filters = params[:filters_hash][:filters] || [];
    return if filters.count <= 0

    format_filters

    filters.each do |filter|
      @invoices = @invoices.where('lower(shipment_invoice_items.upc) LIKE :search_term OR lower(shipment_invoice_items.vendor_sku) LIKE :search_term OR lower(shipment_invoice_items.title) LIKE :search_term', search_term: "%#{filter[:value].downcase}%") if filter[:field] == "keyword" and filter[:value].present?
    end
  end

  def filter_invoice_items_records
    params[:filters_hash] = JSON.parse(params[:filters_hash])
    filters = params[:filters_hash][:filters] || [];
    return if filters.count <= 0

    format_filters

    filters.each do |filter|
      @shipment_invoice_items = @shipment_invoice_items.where('lower(upc) LIKE :search_term OR lower(vendor_sku) LIKE :search_term OR lower(title) LIKE :search_term', search_term: "%#{filter[:value].downcase}%") if filter[:field] == "keyword" and filter[:value].present?
    end
  end

  def format_filters
    params[:filters_hash][:filters].each do |filter|
      if filter[:field] == "status" or filter[:field] == "condition"
        next unless filter[:value].present?
        filter[:value] = [filter[:value]] if !(filter[:value].kind_of?(Array))#converting single string search to array to make search uniform with IN Operator for queries
        filter[:value] = filter[:value].select{|val| val.present? }
      end
    end
  end

end
