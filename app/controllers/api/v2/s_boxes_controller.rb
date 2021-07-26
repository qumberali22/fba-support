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
    render json: {box: SBox.create()}, status: 200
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
      @box.destroy
    end
    render json: {box: @box}, status: 200
  end

  def show
    render json: {box: @box}, status: 200
  end

  def map_filters(filters_hash)
    boxes = SBox.all
    return boxes if filters_hash.blank? || filters_hash[:filters].blank?
    filters_hash[:filters].each do |filter|
      case filter[:field]
      when "shipment_id"
        boxes = SBox.joins(box_items: :inbound_shipment).where('shipment_id = ?', "%#{filter[:value]}%")
      end
    end
    boxes
  end

  def set_box
    @box = SBox.find_by_id(params[:id])
    ((render json: {success: false, message: 'Invalid Box Id!'}, status: 422);return) unless @box
  end

  def s_box_params
    params[:s_box] = JSON.parse(params[:s_box]) rescue params[:s_box]
    params.require(:s_box).permit(
      box_items: [
        :id,
        :inbound_shipment_item_id,
        :quantity,
        :inbound_shipment_id,
        :_destroy
      ]
    )
  end

end
