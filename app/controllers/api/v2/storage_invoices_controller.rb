class Api::V2::StorageInvoicesController < ActionController::API
  include UsersHelper
  before_action :authenticate_user!
  before_action :generate_query, only: [:index, :user_invoices]
  impersonates :user

  def index
    @storage_invoices = StorageInvoice.where(warehouse_id: current_user.id).where(@query).order("created_at desc")

    total_records = @storage_invoices.count
    render json: { storage_invoices: @storage_invoices.page(params[:page] || 1).per(params[:per_page] || 10).as_json(skip_stripe_details: true), total_records: total_records }, status: 200
  end

  def show
    @storage_invoice = StorageInvoice.find_by(id: params[:id])
    render json: { storage_invoice: @storage_invoice }, status: 200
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
    user = current_user.warehouse_worker? ? current_user.warehouse_manager : current_user
    @storage_invoices = user.storage_invoices.where(@query)
    total_invoices = @storage_invoices.count
    @storage_invoices = @storage_invoices.page(params[:page] || 1).per(params[:per_page] || 10)
    render json: { storage_invoices: @storage_invoices.as_json(skip_stripe_details: true), total_records: total_invoices }, status: 200
  end

  def users
    if current_user.admin?
      @users = User.joins(:storage_invoices).distinct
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

  def generate_query
    params[:filters_hash] = JSON.parse(params[:filters_hash])
    @query = FiltersService.generate_query(params[:filters_hash], "storage_invoices")
  end

end
