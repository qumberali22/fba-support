class StorageInvoicesController < ActionController::API
  before_action :authenticate_user!

  def index
    storage_invoices = StorageInvoice.all
    query = FiltersService.generate_query(params[:filters_hash])

    total_records = storage_invoices(query).count
    render json: { storage_invoices: storage_invoices, total_records: total_records }, status: 200
  end
end
