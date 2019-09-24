class Api::V2::VendorItemsController < ActionController::API
  def index
    vendor_items = Vendoritem.joins(:vendor).where(vendors: {user_id: current_user.id})
    if params[:vendor_id].present?
      vendor_items = vendor_items.where(vendors: {id: params[:vendor_id]})
    end
    filter_records
    vendor_items = vendor_items.joins(:vendorasin).page(params[:filters_hash][:pageNumber] || 1).per(params[:filters_hash][:limit] || 10)
    render json: {vendor_items: vendor_items}
  end

  private

  def filter_records
    params[:filters_hash] = "{}" unless params[:filters_hash]
    params[:filters_hash] = JSON.parse(params[:filters_hash])
    filters = params[:filters_hash][:filters] || [];
    return if filters.count <= 0

    format_filters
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
