class Api::V2::InboundShipmentsController < ActionController::API
  before_action :authenticate_user!
  # before_action :check_environment, only: [:add_item_into_shipment, :update_shipment_item, :create_from_plan]

  def index
    per_page   = params[:per_page] || 10
    page_num   = params[:page_num] || 1
    params[:filters_hash] = JSON.parse(params[:filters_hash])
    query = map_filters(params[:filters_hash])

    if current_user.admin?
      inbound_shipments = InboundShipment.where("shipment_status = 'WORKING'").where(query)
    else
      inbound_shipments = current_user.where("shipment_status = 'WORKING'").inbound_shipments.where(query)
    end

    total = inbound_shipments.count
    inbound_shipments = inbound_shipments.page(page_num.to_i).per(per_page.to_i)
    filtered_data = []
    inbound_shipments.each do |shipment|
      data = {
        id: shipment.id,
        shipment_id: shipment.shipment_id,
        destination_fulfillment_center_id: shipment.destination_fulfillment_center_id,
        sku_count: shipment.sku_count,
        ship_qty: shipment.ship_qty,
        user_name: shipment.user.full_name,
        status: shipment.shipment_status,
        created_at: shipment.created_at.strftime("%B %d, %Y")
      }
      filtered_data << data
    end

    render json: {inbound_shipments: inbound_shipments, total_records: total}, status: 200
  end

  def working_shipments
    ((render json: {success: false, message: 'Missing stage id!'}, status: 422);return) if params[:stage_id].blank?

    per_page   = params[:per_page] || 10
    page_num   = params[:page_num] || 1
    filters_hash = params[:filters_hash]
    params[:filters_hash] = JSON.parse(params[:filters_hash])
    map_filters(params[:filters_hash])

    work_order = OutboundShipment.find(params[:stage_id])
    user = work_order.try(:vendoritem).try(:vendor).try(:user)
    if user.nil?
      render json: {inbound_shipments: [], total_records: 0}, status: 200
      return
    end
    selected_shipment = ""
    selected_status = ""
    unless work_order.nil?
      selected_shipment = work_order.shipment_id
      selected_status = work_order.stage_status
    end
    # if current_user.admin?
    #   inbound_shipments = InboundShipment.all
    # else
    #   inbound_shipments = current_user.inbound_shipments.all
    # end
    inbound_shipments = user.inbound_shipments.where("shipment_status = 'WORKING'").where(are_cases_required: !work_order.loose_box)
    inbound_shipments = inbound_shipments.search_on(@search)
    total = inbound_shipments.count
    inbound_shipments = inbound_shipments.page(page_num.to_i).per(per_page.to_i)
    filtered_data = []
    inbound_shipments.each do |shipment|
      data = {
        id: shipment.id,
        shipment_id: shipment.shipment_id,
        destination_fulfillment_center_id: shipment.destination_fulfillment_center_id,
        sku_count: shipment.sku_count,
        ship_qty: shipment.ship_qty,
        user_name: user.full_name,
        status: shipment.shipment_status,
        created_at: shipment.created_at.strftime("%B %d, %Y")
      }
      data[:operation] = 'add'
      if selected_status == "SHIPMENT"
        if shipment.shipment_id == selected_shipment
          data[:operation] = 'remove'
        else
          data[:operation] = 'none'
        end
      end
      filtered_data << data
    end

    render json: {inbound_shipments: filtered_data, total_records: total}, status: 200
  end

  def inbound_shipment_items
    render json: {inbound_shipment_items: InboundShipment.find(params[:id]).inbound_shipment_items}, status: 200
  end

  def add_item_into_shipment
    ((render json: {success: false, message: 'Missing stage id!'}, status: 422);return) if params[:stage_id].blank?

    shipment_id = params[:shipment_id]
    work_order = OutboundShipment.find(params[:stage_id])
    if work_order.nil?
      render json: {status: false, message: 'Stage Item is not valid.'}, status: 422
      return
    end
    inbound_shipment = InboundShipment.find(shipment_id)

    if inbound_shipment.nil?
      render json: {status: false, message: 'Shipment is not valid'}, status: 422
      return
    end

    sku = work_order.vendoritem.seller_sku.sku
    same_product = inbound_shipment.inbound_shipment_items.where(seller_sku:  sku).first
    if same_product
      ((render json: {status: false, message: 'Case quantity is different!'}, status: 422); return) unless same_product.quantity_in_case == work_order.case_qty
      new_qty = same_product.quantity_shipped +  work_order.workable_quantity
      result = updateshipment(inbound_shipment.id, params[:stage_id],0)
    else
      result = {status:  true}
      new_qty = work_order.workable_quantity
    end

    if result[:status]
      result = updateshipment(inbound_shipment.id, params[:stage_id], new_qty)
      if result[:status]
        inbound_shipment_item = inbound_shipment.inbound_shipment_items.where(seller_sku:  sku).first_or_create
        inbound_shipment_item.quantity_shipped += new_qty
        inbound_shipment_item.pending_po_id = work_order.pending_po_id
        inbound_shipment_item.save

        work_order.shipment_id = inbound_shipment.shipment_id
        work_order.stage_status = "SHIPMENT"
        work_order.in_shipment_quantity += work_order.workable_quantity
        work_order.save
        if work_order.work_order_detail
          work_order_detail.in_shipment_quantity += work_order.workable_quantity
          work_order_detail.received_quantity -= work_order.workable_quantity
          work_order_detail.save
        end
        render json: {status: true, message: 'Operations successfully done.', work_order: work_order}, status: 200
        return
      else
        inbound_shipment_item = inbound_shipment.inbound_shipment_items.where(seller_sku:  sku).first
        inbound_shipment_item.destroy unless inbound_shipment_item.nil?

        OutboundShipment.joins(:vendoritem).joins("INNER JOIN seller_skus on seller_skus.id = vendoritems.seller_sku_id").where(shipment_id: inbound_shipment.shipment_id).where("seller_skus.sku = ?", sku).update_all(shipment_id: "", stage_status:  "RECEIVED")

        render json: {status: false, message: 'Failed to add the quantity of shipment item.'}, status: 422
        return
      end
    end

    render json: {status: false, message: result[:msg]}, status: 422
  end

  def create_from_plan
    work_order = OutboundShipment.find(params[:stage_id])
    shipments = []
    work_order.inbound_shipplan_items.each do |plan_item|
      next if work_order.nil? || plan_item.inbound_shipplan.nil?

      result = createshipment(InboundShipplan.find(plan_item.inbound_shipplan))
      result[:shipment] = @shipment
      shipments << result
    end
    generate_work_orders(work_order, shipments)
    render json: {success: true, message: 'Shippment successfully created.', work_orders: shipments}, status: 200
  end

  def generate_work_orders(work_order, shipments)
    work_order_detail = WorkOrderDetail.where(original_work_order_ref: work_order.id).first_or_create
    work_order_detail.update(received_quantity: work_order.received_quantity, in_shipment_quantity: work_order.in_shipment_quantity)
    shipments.each do |shipment|
      if shipment[:status]
        shipment[:shipment].inbound_shipment_items.each do |is_item|
          box_qty = is_item.quantity_shipped/work_order.case_qty
          new_wo = is_item.outbound_shipments.create(box_qty: box_qty, case_qty: work_order.case_qty, show_case_qty: work_order.case_qty, workable_id: work_order.workable_id, workable_type: work_order.workable_type, cost: work_order.cost, vendoritem_id: work_order.vendoritem_id, work_order_detail_id: work_order_detail.id, in_shipment_quantity: is_item.quantity_shipped, loose_box: work_order.loose_box, shipment_id: is_item.inbound_shipment.shipment_id)
          new_wo.update(working_quantity: is_item.quantity_shipped) if work_order.loose_box
          new_wo.update(stage_status: "SHIPMENT")
          shipment[:work_order] = new_wo

          work_order_detail.in_shipment_quantity += is_item.quantity_shipped
          work_order_detail.received_quantity -= is_item.quantity_shipped
          work_order_detail.save

          work_order.loose_box ? work_order.working_quantity -= is_item.quantity_shipped : work_order.box_qty -= box_qty
          work_order.save
        end
        shipment.delete(:shipment)
      end
    end
    work_order.update(box_qty: work_order_detail.received_quantity/work_order.case_qty)
  end

  def update_shipment_item
    ((render json: {success: true, message: 'Missing Parameters!'}, status: 200);return) if [params[:shipment_item_id], params[:quantity], params[:stage_id]].any?(&:blank?)

    shipment_item = InboundShipmentItem.find(params[:shipment_item_id])
    ((render json: {success: false, message: 'Quantity must be greater than the previous quantity!'}, status: 422); return) if (shipment_item.quantity_shipped > params[:quantity].to_i)

    shipment = shipment_item.inbound_shipment
    work_order = OutboundShipment.find(params[:stage_id])
    sku = work_order.vendoritem.seller_sku.sku
    quantity = params[:quantity].to_i

    ((render json: {success: false, message: 'Shippment not present against this plan!'}, status: 422); return) if shipment.blank?

    ((render json: {success: false, message: 'Quantity cannot be more then work able quantity!'}, status: 401); return) if quantity > work_order.workable_quantity

    result = updateshipment(shipment.id, params[:stage_id], quantity)
    if result[:status]
      increased_quantity = (work_order.in_shipment_quantity - quantity).abs
      shipment_item.quantity_shipped += increased_quantity
      shipment_item.save

      work_order.in_shipment_quantity += increased_quantity
      box_qty = increased_quantity/work_order.case_qty

      work_order.loose_box ? work_order.working_quantity += increased_quantity : work_order.box_qty += box_qty
      work_order.save

      work_order.work_order_detail.update(in_shipment_quantity: (work_order.work_order_detail.in_shipment_quantity + increased_quantity), received_quantity: (work_order.work_order_detail.received_quantity - increased_quantity))

      render json: {success: true, message: 'Shippment successfully updated.', work_order: work_order}, status: 200
    else
      inbound_shipment_item = shipment.inbound_shipment_items.where(seller_sku: sku).first
      inbound_shipment_item.destroy unless inbound_shipment_item.nil?

      OutboundShipment.joins(vendoritem: :seller_sku).where(shipment_id: shipment.id).where("seller_skus.sku = ?", sku).update_all(shipment_id: "", stage_status: "RECEIVED")

      render json: {success: false, message: 'Failed to update the quantity of shipment item.'}
    end
  end

  def map_filters(filters_hash)
    return if filters_hash.blank? || filters_hash[:filters].blank?
    search_query = "true "
    filters_hash[:filters].each do |filter|
      case filter[:field]
      when "keyword"
        @search = filter[:value]
        search_query +=  " AND " + "( inbound_shipments.destination_fulfillment_center_id LIKE '%#{filter[:value]}%' OR inbound_shipments.shipment_id LIKE '%#{filter[:value]}%')"
      when "user_id"
        @user_id = filter[:value]
        search_query +=  " AND " + "user_id = '%#{filter[:value]}%'"
      end
    end
    search_query
  end

  def users
    if current_user.admin?
      @users = User.joins(:inbound_shipments).distinct
      response = {
        users: @users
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

  private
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
      merchant_id: user.seller_id,
      aws_access_key_id: $mws_developer_id,
      auth_token: user.mws_access_token,
      aws_secret_access_key: $mws_developer_secret)

    inbound_shipment_items = []
    prep_details = []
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
      :prep_details_list => prep_details,
      :quantity_in_case => work_order.case_qty
    }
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

  def createshipment(ship_plan)
    adderss = {
      name: ship_plan.name,
      address_line1: ship_plan.address_line1,
      address_line2: ship_plan.address_line2,
      city: ship_plan.city,
      state_or_province_code: ship_plan.state_or_province_code,
      postal_code: ship_plan.postal_code,
      country_code: ship_plan.country_code
    }
    inbound_shipment_header = {
      shipment_name: ship_plan.shipment_name,
      ship_from_address: adderss,
      destination_fulfillment_center_id: ship_plan.destination_fulfillment_center_id,
      label_prep_preference: "SELLER_LABEL",
      are_cases_required: ship_plan.are_cases_required,
      shipment_status: "WORKING",
      intended_box_contents_source: "2D_BARCODE",
    }
    user = ship_plan.user
    client = MWS.fulfillment_inbound_shipment(marketplace: user.mws_market_place_id,
      merchant_id: user.seller_id,
      aws_access_key_id: $mws_developer_id,
      auth_token: user.mws_access_token,
      aws_secret_access_key: $mws_developer_secret)

    inbound_shipment_items = []
    ship_plan.inbound_shipplan_items.each do |item|
      prep_details = []
      item.outbound_shipment.vendoritem.seller_sku.prepinstruction.split(',').each do |prep|
        if prep.blank?
          next
        end
        prep_detail = {
          prep_instruction: prep,
          prep_owner: "SELLER"
        }
        prep_details << prep_detail
      end
      inbound_shipment_item = {
        seller_sku: item.outbound_shipment.vendoritem.sellersku,
        quantity_shipped: item.ship_qty,
        prep_details_list: prep_details,
        quantity_in_case: item.outbound_shipment.case_qty
      }
      inbound_shipment_items << inbound_shipment_item
    end
    begin
      shipment_id = ''
      if Rails.env.production?
        result = client.create_inbound_shipment(ship_plan.shipplan_id, inbound_shipment_header, inbound_shipment_items).parse
        shipment_id = result["ShipmentId"]
      end
      shipment_id = shipment_id.presence || ship_plan.shipplan_id
      unless shipment_id.blank?
        @shipment = user.inbound_shipments.find_or_create_by(shipment_id: shipment_id)
        @shipment.copy_from_plan(ship_plan)
        ship_plan.inbound_shipplan_items.each do |item|
          item_sku = item.try(:outbound_shipment).try(:vendoritem).try(:seller_sku).try(:sku)
          if item_sku.blank?
            next
          end
          shipment_item = @shipment.inbound_shipment_items.where(seller_sku: item_sku).first_or_create
          shipment_item.seller_sku = item_sku
          shipment_item.quantity_shipped += item.ship_qty
          shipment_item.quantity_in_case = item.case_qty
          shipment_item.quantity_received = 0
          shipment_item.expired_date = item.try(:outbound_shipment).try(:expired_date)
          shipment_item.pending_po_id = item&.outbound_shipment&.pending_po_id
          shipment_item.save

          # work_order = item.outbound_shipment
          # unless work_order.nil?
          #   work_order.stage_status = "SHIPMENT"
          #   work_order.shipment_id = shipment_id
          #   work_order.shipment_item_id = shipment_item.id

          #   work_order.save
          # end
        end
        ship_plan.destroy
      end
    rescue Exception => error
      return {status: false, msg: error.message}
    end
    return {status: true, msg: 'Created Successfully!'}
  end

  def check_environment
    ((render json: {success: false, message: 'Not available in development environment'}, status: 401); return) if Rails.env.development?
  end

end
