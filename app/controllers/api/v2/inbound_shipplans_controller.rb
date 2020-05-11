class Api::V2::InboundShipplansController < ActionController::API
  before_action :authenticate_user!
  impersonates :user

  def index
    per_page   = params[:per_page] || 10
    page_num   = params[:page_num] || 1
    filters_hash = JSON.parse(params[:filters_hash])
    map_filters(params[:filters_hash])

    ((render json: {success: false, message: 'Missing stage id!'}, status: 422);return) if params[:stage_id].blank?
    work_order = OutboundShipment.find(params[:stage_id])
    user = work_order.try(:vendoritem).try(:vendor).try(:user)
    if user.nil?
      render json: {ship_plans: [] , total_records: 0}, status: 200
      return
    end

    # if current_user.admin?
    #     @ship_plans = InboundShipplan.all
    # else
    #     @ship_plans = current_user.inbound_shipplans
    # end
    ship_plans = user.inbound_shipplans.search_on(@search)
    total = ship_plans.count
    ship_plans = ship_plans.page(page_num.to_i).per(per_page.to_i)
    filtered_data = []
    ship_plans.each do |shipplan|
      data = {
        shipplan_id: shipplan.shipplan_id,
        destination_fulfillment_center_id: shipplan.destination_fulfillment_center_id,
        sku_count: shipplan.sku_count,
        ship_qty: shipplan.ship_qty,
        user_name: user.full_name
      }

      filtered_data << data
    end

    render json: {ship_plans: filtered_data, total_records: total}, status: 200
  end

  private

  def map_filters(filters_hash)
    return if filters_hash.blank? || filters_hash[:filters].blank?
    filters_hash[:filters].each do |filter|
      case filter[:field]
      when "keyword"
        @search = filter[:value]
      end
    end
  end
end
