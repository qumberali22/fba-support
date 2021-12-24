class Api::V2::RemovalInvoicesController < ActionController::API
  include UsersHelper
  before_action :authenticate_user!
  impersonates :user

  def index
    @removal_invoices = RemovalInvoice.all
    filter_records
    sort_records

    total_records = @removal_invoices.count
    @removal_invoices = @removal_invoices.page(params[:page] || 1).per(params[:per_page] || 10)
    render json: {
      removal_invoices: @removal_invoices,
      total_records: total_records
    }
  end

  def approve
    @removal_invoice = RemovalInvoice.find_by(id: params[:id])
    @removal_invoice.update(approval_date: params[:approval_date], chargeable_total: params[:chargeable_total])
    if @removal_invoice.grand_total != params[:chargeable_total].to_f.round(2)
      UserMailer.notify_total_mismatch(@removal_invoice, params[:chargeable_total].to_f).deliver_now
    end
    render json: {
      removal_invoice: @removal_invoice
    }
  end

  def paid
    @removal_invoice = RemovalInvoice.find_by(id: params[:id])
    @removal_invoice.update(paid_at: params[:paid_date])
    render json: {
      removal_invoice: @removal_invoice
    }
  end

  def user_invoices
    @removal_invoices = current_user.removal_invoices.where.not(approval_date: nil)
    filter_records
    sort_records

    total_invoices = @removal_invoices.count
    @removal_invoices = @removal_invoices.page(params[:page] || 1).per(params[:per_page] || 10)
    render json: {
      invoices: @removal_invoices,
      total_records: total_invoices
    }
  end

  def users
    if current_user.admin?
      @users = User.joins(:removal_invoices).distinct
      response = {
        users: users_hash(@users)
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
      @removal_invoices = @removal_invoices.where('name LIKE ?', "%#{filter[:value]}%") if (filter[:field] == "keyword" and filter[:value].present?)
      @removal_invoices = @removal_invoices.where(user_id: filter[:value]) if (filter[:field] == "user_id" and filter[:value].present?)
      @removal_invoices = @removal_invoices.where(status: filter[:value]) if (filter[:field] == "status" and filter[:value].present?)
      @removal_invoices = @removal_invoices.where(month: filter[:value]) if (filter[:field] == "month" and filter[:value].present?)
      @removal_invoices = @removal_invoices.where(year: filter[:value]) if (filter[:field] == "year" and filter[:value].present?)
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
      @removal_invoices = @removal_invoices.order(order_string)
    end
  end
end
