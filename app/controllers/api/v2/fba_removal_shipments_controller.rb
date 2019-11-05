class Api::V2::FbaRemovalShipmentsController < ApplicationController

  def get_records
    if current_user.is_warehouse
      @fba_removal_shipments = FbaRemovalShipment.all.includes(:seller_sku)
    else
      @fba_removal_shipments = current_user.fba_removal_shipments.includes(:seller_sku)
    end

    total = @fba_removal_shipments.count
    filter_records
    sort_records
    @fba_removal_shipments = @fba_removal_shipments.page(params[:filters_hash][:pageNumber] || 1).per(params[:filters_hash][:limit] || 10).includes(seller_sku: :user)
    render json: {
      total: total,
      items: @fba_removal_shipments.as_json(include: {seller_sku: {include: {user: {methods: :full_name}}}})
    }
  end

  def show
    @fba_removal_shipment = FbaRemovalShipment.where(tracking_number: params[:id])

    render json: {
      removal_shipment: @fba_removal_shipment.as_json()
    }
  end

  def filter_records
    params[:filters_hash] = JSON.parse(params[:filters_hash])
    filters = params[:filters_hash][:filters] || [];
    return if filters.count <= 0

    format_filters

    filters.each do |filter|
      @fba_removal_shipments = @fba_removal_shipments.where('lower(seller_skus.fnsku) LIKE :search_term OR lower(seller_skus.sku) LIKE :search_term', search_term: "%#{filter[:value].downcase}%") if filter[:field] == "keyword" and filter[:value].present?
    end
  end

  def sort_records
    sortOptions = params[:filters_hash][:sortOptions] || {};
    return if sortOptions.empty?

    order_string = '';
    sortOptions.each do |key, value|
      if key.downcase.include? "full_name"
        order_string += "users.first_name,   users.last_name #{value.upcase}";
      elsif key.downcase.include? "seller_sku."
        order_string += "seller_skus.#{key.split('.')[-1]} #{value.upcase}";
      else
        order_string += "#{key} #{value.upcase}";
      end
    end

    if order_string != ''
      @fba_removal_shipments = @fba_removal_shipments.order(order_string)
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

  def set_params
    params[:filters_hash] = { skip: 1, limit: 10,
                              filters: [
                                        { field: 'keyword', operator: 'contains', value: "" },
                                        { field: 'status', operator: 'in', value: [""] },
                                        { field: 'condition', operator: 'in', value: "2" }
                                        ],
                              sortOptions: { sku: "desc" }
                            }
  end

end
