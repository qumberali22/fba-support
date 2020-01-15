require 'barby'
require 'barby/barcode/code_128'
require 'barby/outputter/ascii_outputter'
require 'barby/outputter/png_outputter'
require 'barby/outputter/html_outputter'

# require 'barby/outputter/rmagick_outputter'
require 'peddler'


$mws_developer_id = ENV['AWS_ACCESS_KEY_ID']
$mws_developer_secret = ENV['AWS_SECRET_ACCESS_KEY']

class Api::V2::OutboundShipmentsController < ActionController::API

  include ::SellerSkusHelper
  before_action :authenticate_user!
  before_action :set_outbound_shipment, only: [:get_previous_address]

  def list_work_order
    filters_hash = params[:filters_hash]
    params[:filters_hash] = JSON.parse(params[:filters_hash])
    map_filters(params[:filters_hash])
    start   = params[:iDisplayStart].to_i
    limit   = params[:iDisplayLength].to_i

    ((render json: { 'aaData' => {} }, status: 200);return) if @search == 'none_xxx'
    seller_sku = user_seller_skus.joins(:vendorasin).where(
      'seller_skus.fnsku = :search OR seller_skus.sku = :search AND vendorasins.asin != :search',
      search: @search
    )
    vendoritem = user_vendoritems.where(
      'asin LIKE :search OR UPC LIKE :search OR vendorsku LIKE :search',
      search: "%#{@search}%"
    )

    if seller_sku.exists?
      render json: outbound_shipments_json(search: @search, user_id: @user_id, start: start, limit: limit), status: 200
    else
      render json: { 'aaData' => {} }, status: 200
    end
  end

  def send_bagger
    id = params[:id]
    outbound_shipment = OutboundShipment.find(id)
    outbound_shipment.bagger = true
    if outbound_shipment.save
      render json: {'status'=>true, message: "Bagger sent successfully"}, status: 200
    else
      render json: {'status'=>false, 'msg'=>'Failed to send to Bagger'}, status: 422
    end
  end
### remove or not
  def list_bagger
    start = params[:iDisplayStart].to_i
    limit = params[:iDisplayLength].to_i
    filters_hash = params[:filters_hash]
    params[:filters_hash] = JSON.parse(params[:filters_hash])
    map_filters(params[:filters_hash])

    unless @search.blank?
      outbound_shipments = OutboundShipment.where(:bagger => 1).search_bagger(@search)
    else
      outbound_shipments = OutboundShipment.where(:bagger => 1)
    end
    total = outbound_shipments.count
    outbound_shipments = outbound_shipments.limit(limit).offset(start)
    nested_data = []
    outbound_shipments.each do |item|
      data = {
        :id => item.id,
        :bagger_number => item.pending_po.vendoritem.seller_sku.bagger_number,
        :image_url => item.pending_po.vendoritem.vendorasin.small_image,
        :name => item.pending_po.vendoritem.vendorasin.name
      }
      nested_data << data
    end
    render json: {'aaData'=>nested_data,"iTotalRecords": total,"iTotalDisplayRecords": outbound_shipments.count}, status: 200
  end

  def get_bagger
    id = params[:id]
    render json: OutboundShipment.find(id), status: 200
  end

  def get_ship_plan_from_stage
    stage_id = params[:id]
    outbound_stage = OutboundShipment.find_by(id: stage_id)

    ((render json: {'status'=>false, 'msg'=>'Stage Item is not valid.'}, status: 404);return) if outbound_stage.nil?
    ((render json: {'status'=>false, 'msg'=>'Shipment is already created.'}, status: 422);return) if outbound_stage.stage_status == "SHIPMENT"

    shipplan_items = outbound_stage.inbound_shipplan_items
    ((render json: {'status' => false, 'msg' => 'Shipplan is not created.'}, status: 422);return) if shipplan_items.count == 0
    render json: {'status' => true, 'data' => shipplan_items}, status: 200
  end

  def create_ship_plan
    stage_id = params[:id]
    qty = params[:qty].to_i
    outbound_stage = OutboundShipment.find_by(id: stage_id);

    ((render json: {'status'=>false, 'msg'=>'Stage Item is not valid.'});return) if outbound_stage.nil?
    ((render json: {'status'=>false, 'msg'=>'It is unable to create shipplan.'});return) unless outbound_stage.shipplan_creatable

    outbound_stage.inbound_shipplan_items.joins(:inbound_shipplan).pluck(:inbound_shipplan_id).each do |plan_id|
      ship_plan = InboundShipplan.find_by(id: plan_id)
      ship_plan.destroy unless ship_plan.nil?
    end
    outbound_stage.stage_status = "RECEIVED"
    outbound_stage.save
    sku = outbound_stage.pending_po.vendoritem.seller_sku

    ((render json: {'status'=>false, 'msg'=>'Seller SKU information is not existed.'}, status: 422 );return) if sku.nil?

    user = sku.user
    ((render json: {'status'=>false, 'msg'=>'Customer\'s API KEY is not valid.'}, status: 422);return) if user.nil? || user.mws_key_valid == false

    update_prepinstructions(sku.id) if sku.needed_refresh_prep

    sku.reload
    ((render json: {'status'=>false, 'msg'=>"Selected SKU is not valid on Marketplaces"}, status: 422);return) if sku.is_invalid? || sku.prepinstruction.nil?

    if outbound_stage.box_qty != qty
      outbound_stage.update_pending_po_receive(qty - outbound_stage.box_qty)
      outbound_stage.box_qty = qty
      outbound_stage.save
    end

    inbound_shipment_plan_request_items = []

    prep_details = []
    sku.prepinstruction. split(',').each do |prep|
      prep_detail = {
        prep_instruction: prep,
        prep_owner: "SELLER"
      }
      prep_details << prep_detail
    end
    inbound_shipment_plan_request_item = {
      seller_sku: sku.sku,
      quantity: outbound_stage.received_quantity_pack,
      prep_details_list: prep_details #need to check
    }
    inbound_shipment_plan_request_items << inbound_shipment_plan_request_item

    ((render json: {'status'=>false, 'msg'=>"Selected SKU is not valid to create Shipplan"}, status: 422);return) if inbound_shipment_plan_request_items.count == 0

    opts = {
      ship_to_country_code: "US",
      label_prep_preference: "SELLER_LABEL"
    }
    client = MWS.fulfillment_inbound_shipment(marketplace: user.mws_market_place_id,
      merchant_id: user.seller_id,
      aws_access_key_id: $mws_developer_id,
      auth_token: user.mws_access_token,
      aws_secret_access_key: $mws_developer_secret)

    begin
      result = client.create_inbound_shipment_plan(user.warehouse_address, inbound_shipment_plan_request_items,opts).parse
    rescue Exception => error
      render json: {'status'=>false, 'msg'=>error.message}, status: 422
      return
    end
    unless result["InboundShipmentPlans"]["member"].nil?
      members = Array.wrap result["InboundShipmentPlans"]["member"]
      members.each do |shipment|
        destination_fulfillment_center_id = shipment["DestinationFulfillmentCenterId"]
        shipplan_id = shipment["ShipmentId"]
        ship_address = shipment["ShipToAddress"]

        shipplan = user.inbound_shipplans.create(
          shipplan_id: shipplan_id,
          shipment_name: "#{user.first_name[0..2]}_#{Time.now.strftime("%m_%d_%Y")}_#{destination_fulfillment_center_id}",
          postal_code: user.warehouse_address[:postal_code],
          name: user.warehouse_address[:name],
          city: user.warehouse_address[:city],
          country_code: user.warehouse_address[:country_code],
          state_or_province_code: user.warehouse_address[:state_or_province_code],
          address_line2: user.warehouse_address[:address_line2],
          address_line1: user.warehouse_address[:address_line1],
          are_cases_required: false,
          destination_fulfillment_center_id:  destination_fulfillment_center_id,
          ship_to_city: ship_address["City"],
          ship_to_postal_code: ship_address["PostalCode"],
          ship_to_name: ship_address["Name"],
          ship_to_address1: ship_address["AddressLine1"],
          ship_to_address2: ship_address["AddressLine2"],
          ship_to_state: ship_address["StateOrProvinceCode"],
          label_prep_type: "SELLER_LABEL")

        next if shipplan.nil?
        items = Array.wrap (shipment["Items"])
        items.each do |item|
          fnsku = item["member"]["FulfillmentNetworkSKU"]
          seller_sku = item["member"]["SellerSKU"]
          quantity = item["member"]["Quantity"].to_i
          plan_item = outbound_stage.inbound_shipplan_items.create(
            inbound_shipplan_id: shipplan.id,
            box_qty: quantity * outbound_stage.pending_po.vendoritem.packcount / outbound_stage.case_qty,
            case_qty: outbound_stage.case_qty,
            ship_qty: quantity,
          )
          unless plan_item.nil?
            outbound_stage.stage_status = "SHIPPLAN"
            outbound_stage.save
          end
          sku = SellerSku.find_by sku: seller_sku
          unless sku.nil?
            sku.fnsku = fnsku
            sku.inbound_destination = destination_fulfillment_center_id
            sku.save
          end
        end
      end
    end

    render json: {'status'=>true, message: 'Shipment plan created successfully.'}, status: 200
  end

  def get_previous_address
    stage_id = params[:id]
    user = @outbound_shipment&.pending_po&.vendoritem&.vendor&.user
    if user.present?
      render json: {'status'=>false, message: "User for this shipment not found."}, status: 422
    else
      render json: {'status'=>true, 'data'=>user}, status: 200
    end
  end

  def get_box_information
    shipments = OutboundShipment.pending_box_info(params[:asin])
    render json: {'aaData' => shipments.presence || []}, status: 200
  end

  def map_filters(filters_hash)
    return if filters_hash.blank? || filters_hash[:filters].blank?
    filters_hash[:filters].each do |filter|
      case filter[:field]
      when "keyword"
        @search = filter[:value]
      when "user_id"
        @user_id = filter[:value]
      end
    end
  end

  private
    # Use callbacks to share common setup or constraints between actions.
    def set_outbound_shipment
      @outbound_shipment = OutboundShipment.find(params[:id])
    end

    def outbound_shipments_json(search:, start: 1, limit: 12, title: '', user_id: nil)
      outbound_shipments = user_outbound_shipments.joins(pending_po: [{ vendoritem: [:vendor, { seller_sku: :user }] }, :pending_po_index])
                                                  .where('seller_skus.fnsku LIKE :search or seller_skus.sku LIKE :search', search: "%#{search}%")
                                                  .where('vendoritems.vendortitle LIKE ?', "%#{title}%")
                                                  .includes(pending_po: [
                                                              { vendoritem: [{ vendor: :user }, { seller_sku: [:vendorasin, :recent_vendor, user: :company] },
                                                                             { vendorasin: :asin_sellers }] },
                                                              :pending_po_index
                                                            ])
                                                            .limit(limit).offset(start)
      outbound_shipments = outbound_shipments.where(users: { id: user_id }) if user_id.present?
      total_outbound_shipments = outbound_shipments.count
      outbound_shipments = outbound_shipments.limit(limit).offset(start)

      {
        'aaData' => outbound_shipments.as_json(
          methods: %i[received_quantity received_quantity_pack],
          include: [{ pending_po: {
            methods: [:missing],
            include: [:pending_po_index, { vendoritem:
                  {
                    include: [:vendor, { seller_sku: { include: { user: { methods: :full_name, include: :company } } } }],
                    methods: [:title]
                  } }]
          } }]
        ),
        "iTotalRecords": total_outbound_shipments,
        "iTotalDisplayRecords": total_outbound_shipments
      }
    end

    def user_outbound_shipments
      current_user.admin? ? OutboundShipment.all : current_user.outbound_shipments
    end

    def user_vendoritems
      current_user.admin? ? Vendoritem.all : current_user.vendoritems
    end

    def user_seller_skus
      current_user.admin? ? SellerSku.all : current_user.seller_skus
    end
end
