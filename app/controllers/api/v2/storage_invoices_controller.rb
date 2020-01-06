class Api::V2::StorageInvoicesController < ActionController::API
  before_action :authenticate_user!

  def index
    @storage_invoices = StorageInvoice.all
    filter_records
    sort_records

    total_records = @storage_invoices.count
    render json: { storage_invoices: @storage_invoices, total_records: total_records }, status: 200
  end

  def approve
    @storage_invoice = StorageInvoice.find_by(id: params[:id])
    @storage_invoice.update(approval_date: params[:approval_date])
    render json: {
      storage_invoice: @storage_invoice
    }
  end

  def paid
    @storage_invoice = StorageInvoice.find_by(id: params[:id])
    @storage_invoice.update(paid_at: params[:paid_date])
    render json: {
      storage_invoice: @storage_invoice
    }
  end

  def user_invoices
    @storage_invoices = current_user.storage_invoices.where.not(approval_date: nil)
    filter_records
    sort_records

    total_invoices = @storage_invoices.count
    @storage_invoices = @storage_invoices.page(params[:page] || 1).per(params[:per_page] || 10)
    render json: {
      invoices: @storage_invoices,
      total_records: total_invoices
    }
  end

  def users
    if current_user.admin?
      @users = User.joins(:storage_invoices).distinct
      response = {
        users: @users
      }
    else
      response = {
        status: 404,
        message: "You are not allowed to do this action",
        users: []
      }
    end
    render json: response
  end

  private

  def filter_records
    params[:filters_hash] = JSON.parse(params[:filters_hash])
    filters = params[:filters_hash][:filters] || [];
    return if filters.count <= 0
    format_filters
    filters.each do |filter|
      @storage_invoices = @storage_invoices.where('name LIKE ?', "%#{filter[:value]}%") if (filter[:field] == "keyword" and filter[:value].present?)
      @storage_invoices = @storage_invoices.where(user_id: filter[:value]) if (filter[:field] == "user_id" and filter[:value].present?)
      @storage_invoices = @storage_invoices.where(status: filter[:value]) if (filter[:field] == "status" and filter[:value].present?)
      @storage_invoices = @storage_invoices.where(month: filter[:value]) if (filter[:field] == "month" and filter[:value].present?)
      @storage_invoices = @storage_invoices.where(year: filter[:value]) if (filter[:field] == "year" and filter[:value].present?)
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

  def sort_records
    sortOptions = params[:filters_hash][:sortOptions] || {};
    return if sortOptions.length <= 0

    order_string = FiltersService.get_order_string_for_invoies sortOptions

    if order_string != ''
      @storage_invoices = @storage_invoices.order(order_string)
    end
  end
end
