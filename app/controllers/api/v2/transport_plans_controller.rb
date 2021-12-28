class Api::V2::TransportPlansController < ActionController::API
  include UsersHelper
  before_action :authenticate_user!
  impersonates :user

  def index
    @inbound_shipments = current_user.warehouse_worker? ? current_user.warehouse_manager.inbound_shipments : (current_user.admin? ? InboundShipment.all : current_user.inbound_shipments)
    @inbound_shipments = @inbound_shipments.joins(:user).includes(:transport_contents).uniq
    filter_records
    sort_records
    render json: {
      inbound_shipments: @inbound_shipments.page(params[:page] || 1).per(params[:per] || 10),
      total: @inbound_shipments.count
    }
  end

  def shipment_statuses
    render json: {
      statuses: InboundShipment::SHIPMENT_STATUSES
    }
  end

  def users
    @users = current_user.admin? ? User.joins(:inbound_shipments).uniq : []
    render json: {
      users: users_hash(@users)
    }
  end

  def delete_from_amazon
    @inbound_shipment = InboundShipment.find_by(id: params[:id])
    if @inbound_shipment.shipment_status != "WORKING"
      render json: {
        status: 402,
        message: "Shipment shall be in WORKING status!"
      }
      return
    end
    response = TransportContentService.new(nil, @inbound_shipment.shipment_id).delete_shipment
    if response[:success]
      render json: {status: 200, message: "Shipment #{@inbound_shipment.shipment_id} MARKED AS DELETED successfully!"}
    else
      render json: {status: 402, message: response[:error]}
    end
  end

  private

  def filter_records
    params[:filters_hash] = JSON.parse(params[:filters_hash])
    filters = params[:filters_hash][:filters] || [];
    return if filters.count <= 0
    format_filters
    shipment_filter_string = "lower(inbound_shipments.name) LIKE :search_term OR
                              lower(inbound_shipments.shipment_name) LIKE :search_term OR
                              lower(inbound_shipments.shipment_id) LIKE :search_term OR
                              lower(inbound_shipments.city) LIKE :search_term OR
                              lower(inbound_shipments.label_prep_type) LIKE :search_term OR
                              lower(inbound_shipments.destination_fulfillment_center_id) LIKE :search_term OR
                              lower(inbound_shipments.state_or_province_code) LIKE :search_term OR
                              lower(inbound_shipments.shipment_status) LIKE :search_term OR
                              lower(users.first_name) LIKE :search_term OR
                              lower(users.last_name) LIKE :search_term"
    filters.each do |filter|
      @inbound_shipments = @inbound_shipments.joins(inbound_shipment_items: :outbound_shipments).uniq if filter[:field] == "created_on_fba" and filter[:value]
      @inbound_shipments = @inbound_shipments.where(user_id: filter[:value]) if filter[:field] == "user_id" and filter[:value].present?
      @inbound_shipments = @inbound_shipments.where(shipment_filter_string, search_term: "%#{filter[:value].downcase}%") if (filter[:field] == "keyword" and filter[:value].present?)
      @inbound_shipments = @inbound_shipments.where(shipment_status: filter[:value]) if filter[:field] == "shipment_status" and filter[:value].present?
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

    order_string = FiltersService.get_order_string_for_transport_content sortOptions

    if order_string != ''
      @invoices = @invoices.order(order_string)
    end
  end

end
