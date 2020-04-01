class Api::V2::CombinedInvoicesController < ActionController::API
  before_action :authenticate_user!
  impersonates :user

  def index
    @combined_invoices = if current_user.admin?
                          InvoiceReference.all
                         else
                          current_user.invoice_references
                         end
    filter_records
    sort_records

    render json: {
      invoices: @combined_invoices.order(updated_at: :desc).page(params[:page] || 1).per(params[:per] || 10).as_json,
      total: @combined_invoices.count
    }
  end

  private

  def filter_records
    params[:filters_hash] = JSON.parse(params[:filters_hash])
    filters = params[:filters_hash][:filters] || [];
    return if filters.count <= 0
    format_filters
    filters.each do |filter|
      @combined_invoices = @combined_invoices.where('invoice_name LIKE ?', "%#{filter[:value]}%") if (filter[:field] == "keyword" and filter[:value].present?)
      @combined_invoices = @combined_invoices.where('invoiceable_type LIKE ?', "%#{filter[:value]}%") if (filter[:field] == "invoiceable_type" and filter[:value].present?)
      @combined_invoices = @combined_invoices.where("paid_at IS#{' NOT' if (filter[:value])} NULL") if (filter[:field] == "paid")
      @combined_invoices = @combined_invoices.where("approved_at IS#{' NOT' if (filter[:value])} NULL") if (filter[:field] == "approved")
    end
  end

  def format_filters
    params[:filters_hash][:filters].each do |filter|
      if filter[:field] == "status" or filter[:field] == "condition"
        next unless filter[:value].present?
        filter[:value] = [filter[:value]] if !(filter[:value].kind_of?(Array))
        filter[:value] = filter[:value].select{|val| val.present? }
      end
    end
  end

  def sort_records
    sortOptions = params[:filters_hash][:sortOptions] || {};
    return if sortOptions.length <= 0

    order_string = FiltersService.get_order_string_for_invoies sortOptions

    if order_string != ''
      @combined_invoices = @combined_invoices.order(order_string)
    end
  end
end
