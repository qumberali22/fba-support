class Api::V2::CombinedInvoicesController < ActionController::API
  before_action :authenticate_user!

  def index
    @combined_invoices = if current_user.admin?
                          InvoiceReference.all
                         else
                          current_user.invoice_references
                         end
    render json: {
      invoices: @combined_invoices.page(params[:page] || 1).per(params[:per] || 10).as_json,
      total: @combined_invoices.count
    }
  end
end
