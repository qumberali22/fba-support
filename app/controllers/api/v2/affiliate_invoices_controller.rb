class Api::V2::AffiliateInvoicesController < ActionController::API
  before_action :authenticate_user!
  before_action :generate_query, only: [:index, :user_invoices]
  impersonates :user

  def index
    if current_user.admin? || current_user.is_affiliate_manager?
      manager = current_user.is_affiliate_manager? ? current_user : User.find_by(id: params[:manager_id])
      affiliate_invoices = if manager.is_owner?
                              AffiliateInvoice.joins(:user).where(users: {affiliate_manager_id: manager.id})
                           else
                              AffiliateInvoice.joins(:user).where("users.affiliate_manager_id = ? OR user_id = ? ", manager.id, manager.id)
                           end
      affiliate_invoices = affiliate_invoices.where(@query)
      total_records = affiliate_invoices.count
      affiliate_invoices = affiliate_invoices.page(params[:page] || 1).per(params[:per_page] || 10)
      latest_updated_at = AffiliateInvoice.where(month: I18n.l(1.month.ago, format: "%B")).order("updated_at").last&.updated_at
      render json: { affiliate_invoices: affiliate_invoices, total_invoices: total_records, latest_updated_at: latest_updated_at }, status: 200
    else
      (render json: {status:false, message: 'You are not allowed to do this action'}, status: 404)
    end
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

  def regenerate_invoices
    date = [params[:months_ago].to_i, 1].max.months.ago
    month = I18n.l(date, format: "%B")
    invoice = if current_user.is_affiliate_manager?
                AffiliateInvoice.where(user_id: current_user.affiliates.ids, month: month).last
              else
                AffiliateInvoice.where(month: month).last
              end
    invoice.update_column(:updated_at, Time.now) if invoice
    GenerateAffiliateInvoicesWorker.perform_async([params[:months_ago].to_i, 1].max, current_user.id, params[:invoice_type])
    render json: {success: true, message: "Affiliates invoices for the month of #{month} are being generated in background. You will be notified by email when it will be completed.", latest_updated_at: invoice&.updated_at}
  end

  def generate_query
    # params[:filters_hash] = "{\"filters\":[{\"field\": \"keyword\",\"operator\": \"like\",\"value\": \"f\"}, {\"field\": \"user_id\",\"operator\": \"=\",\"value\": \"152\"}] }"
    params[:filters_hash] = JSON.parse(params[:filters_hash])
    @query = FiltersService.generate_query(params[:filters_hash], "affiliate_invoices")
  end

end
