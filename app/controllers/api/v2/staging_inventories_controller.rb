class Api::V2::StagingInventoriesController < ActionController::API
  before_action :authenticate_user!
  impersonates :user

  def index
    params[:filters_hash] = JSON.parse(params[:filters_hash])
    query = FiltersService.generate_query(params[:filters_hash], "staging_inventories")
    staging_inventories = StagingInventory.where(query).joins(:vendoritem)
    render json: {inventories: staging_inventories.page(params[:page_num] || 1).per(params[:per_page] || 10), totalRecords: staging_inventories.count }, status: 200
  end

end
