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
  include ::UsersHelper
  before_action :authenticate_user!
  before_action :set_outbound_shipment, only: [:get_previous_address, :reset_work_order, :destroy, :print_fba_labels, :print_fba_labels_for_new_users, :remove_from_belt, :check_sku, :put_to_storage]
  impersonates :user

  def update
    work_order = OutboundShipment.find_by_id(params[:id])
    ((render json: {success: false, message: "Work order id is not valid."}, status: 404);return) if work_order.nil?

    if work_order.update(outbound_shipment_params)
      render json: {success: true, message: 'Updated Successfully!'}, status: 200
    else
      render json: {success: false, message: work_order.errors.full_messages}, status: 422
    end
  end

  def presigned_urls
    params[:file_list] = JSON.parse(params[:file_list])
    ((render json: {success: false, message: 'Missing Parameters!'}, status: 422);return) if params[:file_list].blank?
    render json: {
      urls: FbaRemovalShipment.generate_presigned_urls(current_user, params, "gated_item_images")
    }
  end

  def list_work_order
    per_page   = params[:per_page] || 10
    page_num   = params[:page_num] || 1
    params[:filters_hash] = JSON.parse(params[:filters_hash])
    map_filters(params[:filters_hash])

    ((render json: {work_orders: []}, status: 200);return) if @search == 'none_xxx'

    render json: work_orders_json(search: @search.to_s, user_id: @user_id, page: page_num, per_page: per_page), status: 200
  end

  def send_bagger
    id = params[:id]
    outbound_shipment = OutboundShipment.find(id)
    outbound_shipment.bagger = true
    if outbound_shipment.save
      render json: {status: true, message: "Bagger sent successfully"}, status: 200
    else
      render json: {status: false, message: "Failed to send to Bagger"}, status: 422
    end
  end
### remove or not
  def list_bagger
    per_page   = params[:per_page] || 10
    page_num   = params[:page_num] || 1
    filters_hash = params[:filters_hash]
    params[:filters_hash] = JSON.parse(params[:filters_hash])
    map_filters(params[:filters_hash])

    unless @search.blank?
      work_orders = OutboundShipment.where(bagger: 1).wo_search_bagger(@search)
    else
      work_orders = OutboundShipment.where(bagger: 1)
    end
    total = work_orders.count
    work_orders = work_orders.page(page_num.to_i).per(per_page.to_i)
    nested_data = []
    work_orders.each do |item|
      data = {
        id: item.id,
        bagger_number: item.vendoritem.seller_sku.bagger_number,
        image_url: item.vendoritem.vendorasin.small_image,
        name: item.vendoritem.vendorasin.name
      }
      nested_data << data
    end
    render json: {aaData: nested_data, total_records: total}, status: 200
  end

  def get_bagger
    id = params[:id]
    render json: OutboundShipment.find(id), status: 200
  end

  def get_ship_plan_from_stage
    work_order = OutboundShipment.find_by(id: params[:id])

    ((render json: {success: false, message: "Stage Item is not valid."}, status: 404);return) if work_order.nil?
    ((render json: {success: false, message: "Shipment is already created."}, status: 422);return) if work_order.stage_status == "SHIPMENT"

    shipplans = InboundShipplan.joins(:inbound_shipplan_items).where(inbound_shipplan_items: {outbound_shipment_id: work_order.id})
    locations = end_user.shipment_locations.where(inbound_shipment_id: nil)

    shipplans.each_with_index do |plan, index|
      locations_count = end_user.shipment_locations.count
      plan.expected_location = (locations[index].present?) ? locations[index] : end_user.shipment_locations.where(location_number: (locations_count+1)).first_or_create
    end

    ((render json: {success: false, message: 'Shipplan is not created.'}, status: 422);return) if shipplans.count == 0
    render json: {shipplans: shipplans.as_json(current_user: current_user)}, status: 200
  end

  def create_ship_plan
    qty = params[:quantity].to_i
    warehouse_address = Address.find(params[:warehouse_id]).warehouse_address

    work_order = OutboundShipment.find_by(id: params[:id])

    ((render json: {status: false, message: 'Stage Item is not valid.'}, status: 404);return) if work_order.nil?
    ((render json: {status: false, message: 'Missing Are Case Required parameter!'}, status: 422);return) unless params[:are_cases_required] == true || params[:are_cases_required] == false

    ((render json: {status: false, message: 'It is unable to create shipplan.'}, status: 422);return) unless work_order.shipplan_creatable
    ((render json: {status: false, message: 'Loose work order cannot be ship as pack!'}, status: 422);return) if (work_order.loose_box == true) && params[:are_cases_required] == true

    work_order.inbound_shipplan_items.joins(:inbound_shipplan).pluck(:inbound_shipplan_id).each do |plan_id|
      ship_plan = InboundShipplan.find_by(id: plan_id)
      ship_plan.destroy unless ship_plan.nil?
    end
    work_order.stage_status = "RECEIVED"
    work_order.save
    sku = work_order.vendoritem.seller_sku

    ((render json: {status: false, message: 'Seller SKU information is not existed.'}, status: 422 );return) if sku.nil?
    ((render json: {status: false, message: 'Can\'t create plan because Seller SKU is stranded.'}, status: 422 );return) if sku.stranded?

    user = sku.user
    ((render json: {status: false, message: 'Customer\'s API KEY is not valid.'}, status: 422);return) if user.nil? || user.mws_key_valid == false

    update_prepinstructions(sku.id)

    sku.reload
    ((render json: {status: false, message: "Selected SKU is not valid on Marketplaces"}, status: 422);return) if sku.is_invalid? || sku.prepinstruction.nil?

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
      quantity: qty
    }
    inbound_shipment_plan_request_item[:quantity_in_case] = work_order.case_qty if params[:are_cases_required]
    inbound_shipment_plan_request_items << inbound_shipment_plan_request_item

    ((render json: {status: false, message: "Selected SKU is not valid to create Shipplan"}, status: 422);return) if inbound_shipment_plan_request_items.count == 0

    opts = {
      ship_to_country_code: "US",
      label_prep_preference: "SELLER_LABEL"
    }
    client = MWS.fulfillment_inbound_shipment(marketplace: user.mws_market_place_id,
      merchant_id: user.seller_id.to_s.upcase,
      aws_access_key_id: $mws_developer_id,
      auth_token: user.mws_access_token,
      aws_secret_access_key: $mws_developer_secret)
    begin
      result = client.create_inbound_shipment_plan(warehouse_address, inbound_shipment_plan_request_items,opts).parse
    rescue Exception => error
      error_message = error.message
      message_words = error_message.split(" ")
      error_sku = ""
      message_words.each_with_index do |m, index|
        if m == "MSKU" && message_words[index + 2] == "with"
          error_sku = message_words[index + 1]
          error_sku = user.seller_skus.find_by(:sku => error_sku)
          break
        end
      end

      if error_sku.blank?
        sku_n = extract_string(error_message, "sku=", ",")
        error_sku = user.seller_skus.find_by(sku: sku_n)
        @reason = extract_string(error_message, "reason=", "]")&.delete(")")
      end

      if error_sku.present?
        if error_message.downcase.include? "reason HAZMAT".downcase
          error_sku.sku_status = "HAZMAT"
        elsif error_message.downcase.include? "reason ITEM_INELIGIBLE".downcase
          error_sku.sku_status = "ITEM_INELIGIBLE"
        elsif error_message.downcase.include? "reason ITEM_STRANDED".downcase
          error_sku.sku_status = "ITEM_STRANDED"
        elsif @reason.present?
          error_sku.sku_status = @reason
        else
          error_sku.sku_status = error_message
        end
        error_sku.save
        error_sku.reload
      else
        sku.update(sku_status: error_message)
        sku.reload
      end
      ((render json: {status: false, message: error.message, work_order: work_order}, status: 422);return)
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
          postal_code: warehouse_address[:postal_code],
          name: warehouse_address[:name],
          city: warehouse_address[:city],
          country_code: warehouse_address[:country_code],
          state_or_province_code: warehouse_address[:state_or_province_code],
          address_line1: warehouse_address[:address_line1],
          address_line2: warehouse_address[:address_line2],
          are_cases_required: params[:are_cases_required],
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
          if work_order.loose_box
            inbound_shipplan_item = {inbound_shipplan_id: shipplan.id, ship_qty: quantity}
          else
            inbound_shipplan_item = {inbound_shipplan_id: shipplan.id, box_qty: quantity * work_order.bundle_quantity / work_order.case_qty, case_qty: work_order.case_qty, ship_qty: quantity}
          end
          plan_item = work_order.inbound_shipplan_items.create(inbound_shipplan_item)
          unless plan_item.nil?
            work_order.stage_status = "SHIPPLAN"
            work_order.save
          end
          unless sku.nil?
            sku.fnsku = fnsku
            sku.inbound_destination = destination_fulfillment_center_id
            sku.sku_status = "OK"
            sku.save
          end
        end
      end
    end

    render json: {status: true, message: 'Shipment plan created successfully.', work_order: work_order}, status: 200
  end

  def get_previous_address
    stage_id = params[:id]
    user = @work_order&.vendoritem&.vendor&.user
    if user.present?
      render json: {status: false, message: "User for this shipment not found."}, status: 422
    else
      render json: {status: true, data: user}, status: 200
    end
  end

  def get_box_information
    shipments = OutboundShipment.wo_pending_box_info(params[:asin])
    render json: {work_orders: shipments.presence || []}, status: 200
  end

  def map_filters(filters_hash)
    return if filters_hash.blank? || filters_hash[:filters].blank?
    filters_hash[:filters].each do |filter|

      case filter[:field]
      when "keyword"
        @search = filter[:value]
      when "user_id"
        @user_id = filter[:value]
      when "shipment_id"
        @shipment_id = filter[:value]
      when "loose_box"
        @loose_box = filter[:value]
      when "workable_id"
        @workable_id = filter[:value]
      when "gated"
        @sku_status = filter[:value]
      when "fnsku"
        @fnsku_in_list = in_list_query(filter[:value])
      when "workable_type"
        @workable_type = filter[:value]
      when "smart_keyword"
        @smart_keyword = filter[:value]
      when "pending_gated"
        @pending_gated = filter[:value]
      end
    end
  end

  def get_2d_label
    label_data = ""
    shipment = OutboundShipment.find_by(id: params[:id])
    boxed_quantity = shipment.case_qty * shipment.box_qty
    ((render json: {success: true, message: "Cannot generate 2D label of loose box!"}, status: 404);return)if shipment.loose_box
    if shipment.shipment_id.nil?
      render json: {success: true, message: "Shipment ID not present! Please try again later!"}, status: 404
      return
    end
    if shipment.case_qty < 1
      render json: {success: true, message: "Cannot print labels for this shipment! Reason: Negative Per Box Quantity"}, status: 422
      return
    end

    shipment.update(boxed_quantity: boxed_quantity)
    inbound_shipment = InboundShipment.find_by(shipment_id: shipment.shipment_id)
    if inbound_shipment
      @customer_name = inbound_shipment.try(:user).try(:full_name)
      inbound_shipment.update(mix_label_count: inbound_shipment.mix_label_count + boxed_quantity)
    end
    shipment_str = "AMZN,PO:#{shipment.shipment_id},"
    label_data += shipment_str
    asin = shipment.vendoritem.seller_sku.vendorasin.asin rescue nil
    if asin.nil?
      render json: {success: true, message: "ASIN information was not found. Please try again later!"}, status: 422
      return
    end
    label_data += "ASIN:#{asin},QTY:#{shipment.case_qty}"
    render json: {success: true, message: "Data updated successfully!"}, status: 200
  end

  def print_fba_labels
    ((render json: {success: true, message: "Shipment ID not present! Please try again later!"}, status: 404);return) if @work_order.blank?
    ((render json: {success: true, message: "Shipment ID not present! Please try again later!"}, status: 404);return) if @work_order.shipment_id.nil?

    ((render json: {success: true, message: "Cannot print labels for this shipment! Reason: Negative Per Box Quantity"}, status: 422);return) if @work_order.case_qty < 1

    shipment = InboundShipment.find_by_shipment_id(@work_order.shipment_id)

    ((render json: {success: true, message: "Shipment not present!"}, status: 404);return) if shipment.nil?

    transport_content = shipment.latest_transport_plan

    ((render json: {success: true, message: "Related shipment doesn't have any Transport Plan Information (Shipment Type, Is Par-terned and Carrier Name) attached to it, You can attach using following page!", link: "/inbound_shipments/#{shipment.id}"}, status: 404);return) if transport_content.blank?

    ((render json: {success: true, message: "This operation is only available on production!"}, status: 422);return) unless Rails.env.production?

    start_and_end_indexes = @work_order.setup_label_index(shipment)

    if params[:labels_to_print].to_i > 0
      p_l_count = @work_order.printed_labels_count + params[:labels_to_print].to_i
      l_to_b_p = ((@work_order.label_index + p_l_count) - 1)
      end_index = @work_order.label_index + @work_order.box_qty

      end_index = (l_to_b_p > end_index) ? @work_order.label_index + @work_order.box_qty : l_to_b_p
      start_index = (@work_order.label_index + @work_order.printed_labels_count)
      p_l_count = (p_l_count >= @work_order.box_qty) ? @work_order.box_qty : p_l_count

      start_and_end_indexes = [start_index, end_index]
      @work_order.update(printed_labels_count: p_l_count)
    else
      @work_order.update(printed_labels_count: @work_order.box_qty)
    end

    transport_content.update(box_count: shipment.shipment_label_box_count() )
    begin
      transport_content.generate_transport_content_on_amazon()
      response = transport_content.generate_label_request()
      if response[:success]
        decoded_string = Base64.decode64(response[:base64_pdf])
        zip_file = File.open("Output.zip", "wb") do |f|
          f.write(decoded_string)
        end
        Dir.mkdir("public/#{current_user.id}") unless File.exists?("public/#{current_user.id}")

        Zip::File.open("Output.zip") do |zipfile|
          zipfile.each do |file|
            File.open("public/#{current_user.id}/box_labels.pdf", 'wb') do |f|
              f << file.get_input_stream.read
            end
            send_file(
              generate_pdf(start_and_end_indexes),
              file_name: "box_labels.pdf",
              type: "application/pdf"
            )
          end
        end
      else
        render json: {success: false, message: response[:error].to_s}, status: 422
      end
    rescue => e
      render json: {success: false, message: e.to_s}, status: 422
    end
  end

  def print_fba_labels_for_new_users
    ((render json: {success: true, message: "Shipment ID not present! Please try again later!"}, status: 404);return) if @work_order.blank?
    ((render json: {success: true, message: "Shipment ID not present! Please try again later!"}, status: 404);return) if @work_order.shipment_id.nil?

    ((render json: {success: true, message: "Cannot print labels for this shipment! Reason: Negative Per Box Quantity"}, status: 422);return) if @work_order.case_qty < 1

    shipment = InboundShipment.find_by_shipment_id(@work_order.shipment_id)

    ((render json: {success: true, message: "Shipment not present!"}, status: 404);return) if shipment.nil?

    transport_content = shipment.latest_transport_plan

    ((render json: {success: true, message: "Related shipment doesn't have any Transport Plan Information (Shipment Type, Is Par-terned and Carrier Name) attached to it, You can attach using following page!", link: "/inbound_shipments/#{shipment.id}"}, status: 404);return) if transport_content.blank?

    ((render json: {success: true, message: "This operation is only available on production!"}, status: 422);return) unless Rails.env.production?

    start_and_end_indexes = @work_order.setup_label_index(shipment)
    if params[:labels_to_print].to_i > 0
      p_l_count = @work_order.printed_labels_count + params[:labels_to_print].to_i
      l_to_b_p = ((@work_order.label_index + p_l_count) - 1)
      end_index = @work_order.label_index + @work_order.box_qty

      end_index = (l_to_b_p > end_index) ? @work_order.label_index + @work_order.box_qty : l_to_b_p
      start_index = (@work_order.label_index + @work_order.printed_labels_count)
      p_l_count = (p_l_count >= @work_order.box_qty) ? @work_order.box_qty : p_l_count

      start_and_end_indexes = [start_index, end_index]
      @work_order.update(printed_labels_count: p_l_count)
    else
      @work_order.update(printed_labels_count: @work_order.box_qty)
    end

    transport_content.update(box_count: shipment.shipment_label_box_count() )
    begin
      transport_content.generate_transport_content_on_amazon()
      response = transport_content.generate_label_request()
      if response[:success]
        decoded_string = Base64.decode64(response[:base64_pdf])
        zip_file = File.open("Output.zip", "wb") do |f|
          f.write(decoded_string)
        end
        Dir.mkdir("public/#{current_user.id}") unless File.exists?("public/#{current_user.id}")
        Dir.mkdir("public/#{current_user.id}/2d_labels") unless File.exists?("public/#{current_user.id}/2d_labels")
        base64_file = params[:file].tempfile.open.read
        _2d_label = Rails.root.join('public', current_user.id.to_s, '2d_labels', "#{@work_order.shipment_id}_#{@work_order.id}.pdf")
        File.open(Rails.root.join('public', current_user.id.to_s, '2d_labels', "#{@work_order.shipment_id}_#{@work_order.id}.pdf"), 'wb') do |file|
          file.write(base64_file)
        end
        Zip::File.open("Output.zip") do |zipfile|
          zipfile.each do |file|
            File.open("public/#{current_user.id}/box_labels.pdf", 'wb') do |f|
              f << file.get_input_stream.read
            end
          end
        end
        shipment_labels = generate_pdf(start_and_end_indexes)
        resize_pdf("public/#{current_user.id}/box_labels.pdf")
        combined_labels = merge_content("public/#{current_user.id}/box_labels.pdf", _2d_label)

        system("hexapdf batch 'optimize --force --object-streams delete {} {}' public/#{current_user.id}/box_labels.pdf")
        s3_object = S3_BUCKET.put_object({ key: combined_labels, body: open(combined_labels, 'rb'), acl: 'public-read'})
        render json: {s3_file_link: s3_object.public_url, success: true, message: "Generate and pushed successfully!"}, status: 200
      else
        render json: {success: false, message: "Unable to generate combine labels!, Reason: #{e.to_s}"}, status: 422
      end
    rescue => e
      render json: {success: false, message: "Unable to generate combine labels!, Reason: #{e.to_s}"}, status: 422
    end
  end

  def resize_pdf(file)
    pdf = HexaPDF::Document.open(file)
    padding = 70
    pdf.pages.each do |page|
      page[:MediaBox] = [16, 570, 304, 800]
    end
    pdf.write(file)
  end

  def merge_content(shipment_labels, two_d_labels)
    pdf = CombinePDF.new
    product_label = CombinePDF.load(two_d_labels).pages[0]
    CombinePDF.load(shipment_labels).pages.each_with_index do |page, i|
      page.resize([0, 0, 304, 1050], false)
      page << product_label
      pdf << page
    end
    pdf.save "public/#{current_user.id}/box_labels.pdf"
    final_pdf = CombinePDF.load("public/#{current_user.id}/box_labels.pdf")
    final_pdf.pages.each do |page|
      page.resize([0,0,288,432], false)
    end
    final_pdf.save("public/#{current_user.id}/box_labels.pdf")
    "public/#{current_user.id}/box_labels.pdf"
  end

  def print_mix_2d_barcode
    @label_data = ""
    @asin_info = []
    @quantity = 0
    @box_count = params[:box_count].to_i
    shipment_id = params[:shipment_id].to_i
    # params[:work_orders] = JSON.parse(params[:work_orders])
    work_orders_by_asin = params[:work_orders].group_by { |d| d[:asin] }
    work_orders_by_asin.each do |asin, work_orders|
      next if asin.blank?
      work_orders.each do |work_order|
        next if work_order[:quantity_to_be_boxed].to_i < 1
        shipment = OutboundShipment.find_by(id: work_order[:id])
        inbound_shipment = InboundShipment.find_by(shipment_id: shipment_id)
        if shipment
          already_boxed_quantity = shipment.boxed_quantity
          shipment.update(boxed_quantity: (work_order[:quantity_to_be_boxed].to_i * @box_count) + already_boxed_quantity)
          if inbound_shipment
            @customer_name = inbound_shipment.try(:user).try(:full_name)
            inbound_shipment.update(mix_label_count: inbound_shipment.mix_label_count + (@box_count * work_order[:quantity_to_be_boxed].to_i))
          end
        end
      end

      shipment_str = "AMZN,PO:#{shipment_id},"
      quantity_by_asin = work_orders.map { |work_order| work_order[:quantity_to_be_boxed].to_i }.sum
      @label_data += shipment_str
      @label_data += "ASIN:#{asin},QTY:#{quantity_by_asin},"
      @asin_info << {asin: asin, quantity: quantity_by_asin}
      @quantity += quantity_by_asin.to_i
    end

    p @label_data, @asin_info, @customer_name
    if @asin_info.length == 0
      render json: {success: false, message: "Information not enough to print 2D labels. Make sure the ASIN/FNSKU is attached to an inbound shipment and quantities are valid!"}, status: 422
    else
      render json: {success: true, message: "Data updated successfully!"}, status: 200
    end
  end

  def users
    if current_user.admin?
      @users = User.joins(:work_orders).distinct
      response = {
        users: users_hash(@users)
      }
    else
      response = {
        status: 404,
        message: "You are not allowed to do this action",
        users: []
      }
    end
    render json: response
  end

  def sku_exist_in_shipments
    seller_sku = OutboundShipment.find(params[:id]).vendoritem.seller_sku
    exist = seller_sku.user.inbound_shipments.joins(:inbound_shipment_items).where(inbound_shipment_items: {seller_sku: seller_sku.sku}).present?
    render json: {success: true, exist: exist}, status: 200
  end

  def reset_work_order
    ((render json: {success: true, message: "Work Order is not valid!"}, status: 422);return) if @work_order.shipment_id.present?
    if @work_order.shipment_id.blank? && @work_order.work_order_detail.present?
      work_orders = OutboundShipment.where(work_order_detail_id: @work_order.work_order_detail_id)
      work_orders.update(work_order_detail_id: nil)
      @work_order.work_order_detail.delete
    end
    render json: {success: true, message: "Reset Completed Successfully!"}, status: 200
  end

  def destroy 
    dashboard = Dashboard.where(dashboard_date: Date.current, user_id: current_user.id).first
    units = @work_order.loose_box ? @work_order.working_quantity : (@work_order.box_qty * @work_order.case_qty) * @work_order.ppo_bundle_quantity
    if @work_order.shipment_id.present?
      shipment = InboundShipment.find_by_shipment_id(@work_order.shipment_id)
      ((render json: {status: false, message: 'You can remove item from working shipment only!'}, status: 422);return) unless ['WORKING', 'DELETED', 'CANCELLED'].include? shipment.shipment_status
      ((render json: {status: false, message: 'You can remove item from your warehouse shipment only!'}, status: 422);return) if shipment.disabled_for?(current_user)
      in_shipment_quantity = @work_order.in_shipment_quantity
      shipment_item = @work_order.inbound_shipment_item
      new_qty = shipment_item.quantity_shipped - in_shipment_quantity.to_i
      dashboard.update(recieved_unit: dashboard.recieved_unit - units, recieved_shipment: dashboard.recieved_shipment - 1) if @work_order.created_at.to_date == Date.current
      remove_units_and_shipment_for_received(units)
      unless ['DELETED', 'CANCELLED'].include? shipment.shipment_status
        result = updateshipment(shipment.id, @work_order.id, 0)
        if result[:status]
          result = updateshipment(shipment.id, @work_order.id, (new_qty <= 0) ? 0 : new_qty)
          if result[:status]
            # dashboard.recieved_shipment -= in_shipment_quantity.to_i
            # dashboard.in_progress_unit -= in_shipment_quantity.to_i
            shipment_item.quantity_shipped = new_qty
            shipment_item.save
            shipment_item.destroy if new_qty <= 0
          else
            ((render json: {success: false, message: "Failed to update the quantity of shipment item. Reason: #{result[:msg]}"}, status: 422);return)
          end
        else
          ((render json: {success: false, message: "Failed to update the quantity of shipment item. Reason: #{result[:msg]}"}, status: 422);return)
        end
      end
    else
      dashboard.update(recieved_unit: dashboard.recieved_unit - units, recieved_shipment: dashboard.recieved_shipment - 1)
      remove_units_and_shipment_for_received(units)
    end
    dashboard.update(recieved_unit: dashboard.recieved_unit - (in_shipment_quantity || dashboard.recieved_unit)) if @work_order.created_at.to_date == Date.current
    @work_order.sync_back_workable_quantity
    @work_order.destroy
    render json: {success: true, message: "Deleted Successfully!"}, status: 200
  end

  def remove_units_and_shipment_for_received(units)
    if current_user.is_affiliate_manager.nil? && current_user.affiliate_manager_id.present?
      dashboard = Dashboard.where(dashboard_date: Date.current, user_id: current_user.affiliate_manager_id).first
      dashboard.update(recieved_unit: dashboard.recieved_unit - units, recieved_shipment: dashboard.recieved_shipment - 1)
      

    elsif current_user.is_owner_warehouse && @work_order.pending_po_id.present?
      pending_po_index_id = PendingPo.find_by_id(id: @work_order.id).pending_po_index_id
      pending_po_index = PendingPoIndex.find_by_id(pending_po_index_id)
      if pending_po_index.vendor.user != current_user
        dashboard = Dashboard.where(dashboard_date: Date.current, user_id: pending_po_index.vendor.user.id).first
        dashboard.update(recieved_unit: dashboard.recieved_unit - units, recieved_shipment: dashboard.recieved_shipment - 1)
      
      end
    end
  end

  def remove_from_belt
    ((render json: {success: true, message: "Work Order is not valid!"}, status: 422);return) if @work_order.shipment_id.blank?

    if params[:quantity].present?
      @work_order.removed_quantity += params[:quantity].to_i
      @work_order.save

      if ((@work_order.loose_box == false) && (@work_order.removed_quantity >= @work_order.box_qty))  || ((@work_order.loose_box) && (@work_order.removed_quantity >= @work_order.working_quantity))
        @work_order.update(removal_label_status: "HIDDEN")
      end
    else
      @work_order.update(removal_label_status: "HIDDEN")
    end

    render json: {success: true, message: "Updated Successfully!", work_order: @work_order}, status: 200
  end

  def pending_work_orders_of_items
    user = current_user.warehouse_worker? ? current_user.warehouse_manager : current_user
    work_orders = OutboundShipment.location_items.where(receiver_id: user.id, shipment_id: nil)
    render json: {success: true, total_records: work_orders.count, work_orders: work_orders}, status: 200
  end

  def update_remove_mix_2d_label_data
    work_orders = params[:work_orders].to_a
    work_orders = OutboundShipment.mix_2d_removal_update(work_orders)
    render json: {success: true, message: "Updated Successfully!", work_orders: work_orders}, status: 200
  end

  def check_sku
    seller_sku = @work_order.vendoritem.seller_sku
    user = @work_order.vendoritem.seller_sku.user
    sku = GenerateTestShipmentPlanService.new(user, seller_sku, 1).generate_shipment_plan
    if sku.try(:sku_status)&.include?("GetPrepInstructionsForSKU")
      update_prepinstructions(sku.id)
      GenerateTestShipmentPlanService.new(user, seller_sku, 1).generate_shipment_plan
    end
    render json: {success: true, message: "Sku Status refreshed Successfully!", work_order: @work_order.reload}, status: 200
  end

  def put_to_storage
    location = Location.find_by_id(params[:location_id])
    ((render json: {success: true, message: "Location is not valid!"}, status: 422);return) if location.blank?
    seller_sku = @work_order.try(:vendoritem).try(:seller_sku)
    ((render json: {success: true, message: "You can't add valid item into storage from this grid!"}, status: 422);return) if (seller_sku.sku_status == "OK") || seller_sku.stranded == false
    units = @work_order.loose_box ? (@work_order.working_quantity * @work_order.ppo_bundle_quantity.to_i) : ((@work_order.box_qty * @work_order.case_qty) * @work_order.ppo_bundle_quantity.to_i)
    location.add_items_by_work_order(@work_order, units)
    render json: {success: true, message: "Product added to internal storage!", work_order: @work_order.reload}, status: 200
  end

  private

  def outbound_shipment_params
    params[:outbound_shipment] = JSON.parse(params[:outbound_shipment])
    params.require(:outbound_shipment).permit(
      images_attributes: [
        :id,
        :name,
        :url,
        :_destroy
      ]
    )
  end

  def in_list_query(value)
    (["seller_skus.fnsku = '%s'"] * value.size).join(' OR ') % value.collect(&:strip)
  end

  # Use callbacks to share common setup or constraints between actions.
  def set_outbound_shipment
    @work_order = OutboundShipment.find(params[:id])
  end

  def work_orders_json(search:, page:, per_page:, user_id: nil)
    user = current_user.warehouse_worker? ? current_user.warehouse_manager : current_user
    address_ids = user.company.addresses.where(addressable_type: "Company").ids
    pending_pos = (user.is_owner? || user.owner_worker? || user.admin?) ? PendingPo.normal_pos : user.pending_pos_for_work_orders
    warehouse_po_ids = pending_pos.where(pending_po_indices: {company_address_id: address_ids}).uniq.ids
    final_work_orders_ids = user_work_orders.where(by_new_flow: true, workable_id: warehouse_po_ids).ids
    if current_user.is_owner?
        orders_with_pendings_ids = user_work_orders.where(by_new_flow: true).joins(vendoritem: :pending_pos).where('pending_pos.created_at < ?', "14 May 2020".to_date.beginning_of_day).ids
        final_work_orders_ids += orders_with_pendings_ids
    end
    wo_li_ids = user_work_orders.where(workable_type: ['LocationItem', 'FbaRemovalShipment']).ids
    pending_pos.where(pending_po_indices: {distro_user_id: user.id}).each { |pending_po| pending_po.work_orders.each {|work_order| wo_li_ids.push(work_order.id) if work_order.receiver_id == user.id } }
    work_orders = OutboundShipment.where(id: (final_work_orders_ids + wo_li_ids).uniq).joins(vendoritem: [:vendor, { seller_sku: :user }, :vendorasin])
    work_orders = work_orders.where('outbound_shipments.shipment_id LIKE :search OR seller_skus.item_name LIKE :search OR seller_skus.fnsku LIKE :search OR seller_skus.sku LIKE :search OR lower(vendoritems.vendortitle) LIKE lower(:search) OR lower(vendorasins.name) LIKE lower(:search) OR vendoritems.asin LIKE :search OR vendoritems.upc LIKE :search  OR lower(vendors.name) LIKE lower(:search) OR lower(vendorasins.upc) LIKE lower(:search)', search: "%#{search}%") if search.present?
    work_orders = work_orders.where(workable_type: @workable_type) if @workable_type.present?
    work_orders = work_orders.where('lower(outbound_shipments.order_id) LIKE lower(:search) OR lower(outbound_shipments.po_name) LIKE lower(:search)', search: "%#{@smart_keyword}%") if @smart_keyword.present?
    work_orders = work_orders.where(users: { id: user_id }) if user_id.present?
    work_orders = work_orders.where(loose_box: @loose_box) if @loose_box == false or @loose_box == true
    work_orders = work_orders.where(shipment_id: @shipment_id) if @shipment_id.present?
    work_orders = work_orders.where(seller_skus: {sku_status: "OK"}).where(shipment_id: nil) if @pending_gated == "only_pending"
    work_orders = work_orders.where(@fnsku_in_list) if @fnsku_in_list.present?
    work_orders = work_orders.where(workable_type: 'PendingPo', workable_id: @workable_id) if @workable_id.present?
    work_orders = work_orders.where.not(seller_skus: {sku_status: "OK"}).or(work_orders.where(seller_skus: {stranded: true})) if @pending_gated == "only_gated"
    total_work_orders = work_orders.size
    work_orders = work_orders.page(page.to_i).per(per_page.to_i)
    work_orders = {
      work_orders: work_orders.as_json(current_user: current_user, list_work_order: true),
      total_records: total_work_orders
    }
    work_orders
  end

  def user_work_orders
    if current_user.admin? || current_user.owner_worker?
      OutboundShipment.where(removal_label_status: nil)
    elsif current_user.warehouse_worker?
      if current_user.worker_of_affiliate?
        current_user.warehouse_manager.work_orders_for_affiliates
      else
        current_user.warehouse_manager.work_orders.where(removal_label_status: nil)
      end
    else
      current_user.work_orders_for_affiliates
    end
  end

  def user_vendoritems
    if current_user.admin? || current_user.owner_worker?
      Vendoritem.all
    elsif current_user.warehouse_worker?
      current_user.warehouse_manager.vendoritems
    else
      current_user.vendoritems
    end
  end

  def user_seller_skus
    if current_user.admin? || current_user.owner_worker?
      SellerSku.all
    elsif current_user.warehouse_worker?
      current_user.warehouse_manager.seller_skus
    else
      current_user.seller_skus
    end
  end

  def generate_pdf(indexs)
    pages = CombinePDF.load("public/#{current_user.id}/box_labels.pdf").pages
    pdf = CombinePDF.new
    (indexs.first..indexs.last).each do |page_num|
      pdf << pages[(page_num-1)]
    end
    pdf.save("public/#{current_user.id}/box_labels.pdf")
    "public/#{current_user.id}/box_labels.pdf"
  end
  #shipment_id => inbound_shipment, stage_id => outbound_shipment, qty => shipped_qty
  def updateshipment(shipment_id, stage_id, qty)
    work_order = OutboundShipment.find(stage_id)
    shipment = InboundShipment.find(shipment_id)

    # if shipment.shipment_id != work_order.shipment_id && qty == 0
    #   return false
    # end

    adderss = {
      name: shipment.name,
      address_line1: shipment.address_line1,
      address_line2: shipment.address_line2,
      city: shipment.city,
      state_or_province_code: shipment.state_or_province_code,
      postal_code: shipment.postal_code,
      country_code: shipment.country_code
    }
    inbound_shipment_header = {
      shipment_name: shipment.shipment_name,
      ship_from_address: adderss,
      destination_fulfillment_center_id: shipment.destination_fulfillment_center_id,
      label_prep_preference: "SELLER_LABEL",
      are_cases_required: shipment.are_cases_required,
      shipment_status: "WORKING",
      intended_box_contents_source: "2D_BARCODE",
    }

    user = shipment.user

    client = MWS.fulfillment_inbound_shipment(marketplace: user.mws_market_place_id,
      merchant_id: user.seller_id.to_s.upcase,
      aws_access_key_id: $mws_developer_id,
      auth_token: user.mws_access_token,
      aws_secret_access_key: $mws_developer_secret)

    inbound_shipment_items = []
    prep_details = []
    update_prepinstructions(work_order.vendoritem.seller_sku.id)
    prep_instructions = work_order.vendoritem.seller_sku.prepinstruction
    if prep_instructions.present?
      prep_instructions.split(',').each do |prep|
        prep_detail = {
          prep_instruction: prep,
          prep_owner: "SELLER"
        }
        prep_details << prep_detail
      end
    end
    inbound_shipment_item = {
      :seller_sku => work_order.vendoritem.sellersku,
      :quantity_shipped => qty,
      :prep_details_list => prep_details
    }
    inbound_shipment_item[:quantity_in_case] = work_order.case_qty if shipment.are_cases_required
    inbound_shipment_items << inbound_shipment_item
    begin
      if Rails.env.production?
        result = client.update_inbound_shipment(shipment.shipment_id, inbound_shipment_header, inbound_shipment_items).parse
        puts "updateshipment_result #{result}"
      end
      # sku = work_order.pending_po.vendoritem.sellersku


      # if qty == 0
      #   inbound_shipment_item = shipment.inbound_shipment_items.where(:seller_sku => sku).first
      #   inbound_shipment_item.destroy unless inbound_shipment_item.nil?


      #   # work_order.box_qty = qty
      #   work_order.shipment_id = ""
      #   work_order.stage_status = "RECEIVED"
      #   work_order.save


      # else
      #   inbound_shipment_item = shipment.inbound_shipment_items.where(:seller_sku => sku).first_or_create
      #   inbound_shipment_item.quantity_shipped = qty

      #   inbound_shipment_item.save

      #   #

      #   # work_order.box_qty = qty

      #   work_order.shipment_id = shipment.shipment_id
      #   work_order.stage_status = "SHIPMENT"
      #   work_order.save
      # end

    rescue Exception => error
      puts "updateshipment_error #{error.message}"
      puts inbound_shipment_items
      return {status: false, msg: error.message}
    end
    return {status: true, msg: ''}
  end
end
