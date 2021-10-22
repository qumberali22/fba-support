class Api::V2::SBoxesController < ActionController::API
  before_action :authenticate_user!
  impersonates :user
  before_action :set_box, only: [:show, :add_items_into_box, :destroy]

  def index
    per_page   = params[:per_page] || 10
    page_no   = params[:page_no] || 1
    params[:filters_hash] = JSON.parse(params[:filters_hash]) rescue params[:filters_hash]
    boxes = map_filters(params[:filters_hash])
    render json: {box: boxes.page(page_no.to_i).per(per_page.to_i), total_boxes: boxes.count}, status: 200
  end

  def create
    @box = SBox.create(s_box_params)
    package = @box.create_package(package_params)
    TransportContentService.new(package.transport_content_id, nil, nil, false).upload_to_amazon if package.present?
    render json: {box: @box, package: package}, status: 200
  end

  def add_items_into_box
    @box.sync_item_quantity(params[:box_items])
    render json: {box: @box}, status: 200
  end

  def destroy
    if params[:box_item_id].present?
      s_item = BoxItem.find_by_id(params[:box_item_id])
      @box.remove_item(s_item)
      s_item.destroy
    else
      @box.sync_back_item_quantity()
      transport_content_id = @box.package&.transport_content_id
      @box.destroy
      TransportContentService.new(transport_content_id, nil, nil, false).upload_to_amazon if transport_content_id
    end
    render json: {box: @box}, status: 200
  end

  def show
    render json: {box: @box}, status: 200
  end

  def submit_feed
    shipment = InboundShipment.find_by_id(params[:inbound_shipment_id])
    ((render json: {success: false, message: 'Invalid Shipment Id!'}, status: 422);return) unless shipment
    CartonContentFeedWorker.perform_async(shipment, params[:are_cases_required] ? true : false)
    render json: {success: true, message: "Feed added successfully!"}, status: status
  end

  def map_filters(filters_hash)
    boxes = params[:inbound_shipment_id].present? ? SBox.where(inbound_shipment_id: params[:inbound_shipment_id]) : SBox.all
    return boxes if filters_hash.blank? || filters_hash[:filters].blank?
    filters_hash[:filters].each do |filter|
      case filter[:field]
      when "shipment_id"
        boxes = SBox.joins(:inbound_shipment).where('shipment_id = ?', "%#{filter[:value]}%")
      end
    end
    boxes
  end

  def update_box_item_quantity
    box_item = BoxItem.find_by_id(params[:box_item_id])
    inbound_shipment_item = box_item.inbound_shipment_item
    ((render json: {success: false, message: 'Invalid Box Item Id!'}, status: 422);return) unless box_item
    ((render json: {success: false, message: "Can't set quantity more than shipment quantity!"}, status: 422);return) if params[:quantity].to_i > inbound_shipment_item.quantity_shipped
    if (params[:quantity].to_i > box_item.quantity)
      quantity = params[:quantity].to_i - box_item.quantity
      box_item.quantity += quantity
      box_item.save
      inbound_shipment_item.quantity_in_box += quantity
      inbound_shipment_item.save
      render json: {box_item: box_item}, status: 200
    elsif (params[:quantity].to_i < box_item.quantity)
      quantity = box_item.quantity - params[:quantity].to_i
      box_item.quantity -= quantity
      box_item.save
      inbound_shipment_item.quantity_in_box -= quantity
      inbound_shipment_item.save
      render json: {box_item: box_item}, status: 200
    else
      render json: {box_item: box_item}, status: 200
    end
  end

  def set_box
    @box = SBox.find_by_id(params[:id])
    ((render json: {success: false, message: 'Invalid Box Id!'}, status: 422);return) unless @box
  end

  def s_box_params
    params[:s_box] = JSON.parse(params[:s_box]) rescue params[:s_box]
    params.require(:s_box).permit(:inbound_shipment_id)
  end

  def package_params
    params[:package] = JSON.parse(params[:package]) rescue params[:package]
    params.require(:package).permit(
      :transport_content_id,
      :dimenstion_unit,
      :length,
      :width,
      :height,
      :weight_unit,
      :weight)
  end

end
