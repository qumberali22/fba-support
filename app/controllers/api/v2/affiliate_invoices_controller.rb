class Api::V2::AffiliateInvoicesController < ActionController::API
  before_action :authenticate_user!
  before_action :generate_query, only: [:index, :user_invoices]

  def index
    @affiliate_invoices = AffiliateInvoice.where(@query)
    total_records = @affiliate_invoices.count
    @affiliate_invoices = @affiliate_invoices.page(params[:page] || 1).per(params[:per_page] || 2)
    render json: { storage_invoices: @affiliate_invoices, total_records: total_records }, status: 200
  end

  def user_invoices
    @storage_invoices = current_user.storage_invoices.where(@query)
    total_invoices = @storage_invoices.count
    @storage_invoices = @storage_invoices.page(params[:page] || 1).per(params[:per_page] || 10)
    render json: { storage_invoices: @storage_invoices, total_records: total_invoices }, status: 200
  end

  def users
    if current_user.admin?
      @users = User.joins(:affiliate_invoices).distinct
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

  def generate_query
    # params[:filters_hash] = "{\"filters\":[{\"field\": \"keyword\",\"operator\": \"like\",\"value\": \"f\"}] }"
    params[:filters_hash] = JSON.parse(params[:filters_hash])
    @query = FiltersService.generate_query(params[:filters_hash], "affiliate_invoices")
  end

end
