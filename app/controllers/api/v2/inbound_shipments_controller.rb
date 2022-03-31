class Api::V2::InboundShipmentsController < ActionController::API
  include ::SellerSkusHelper
  include ::UsersHelper
  before_action :authenticate_user!
  impersonates :user
  # before_action :check_environment, only: [:add_item_into_shipment, :update_shipment_item, :create_from_plan]



  def index
    per_page   = params[:per_page] || 10
    page_num   = params[:page_num] || 1
    params[:filters_hash] = JSON.parse(params[:filters_hash])
    query = map_filters(params[:filters_hash])
    if current_user.admin? || current_user.owner_worker?
      user = current_user
      user = current_user.warehouse_manager if current_user.owner_worker?
      inbound_shipments = InboundShipment.all
    else
      user = current_user.warehouse_worker? ? current_user.warehouse_manager : current_user
      inbound_shipments = user.inbound_shipments_for_work_order
    end
    inbound_shipments = inbound_shipments.where(generated_by_id: user.id)
    inbound_shipments = inbound_shipments.where(shipment_status: @shipment_status) if @shipment_status.present?
    inbound_shipments = inbound_shipments.left_outer_joins(outbound_shipments: {vendoritem: [:vendor, { seller_sku: :user }, :vendorasin]}).distinct.where('inbound_shipments.destination_fulfillment_center_id LIKE :search OR inbound_shipments.shipment_id LIKE :search OR seller_skus.item_name LIKE :search OR seller_skus.fnsku LIKE :search OR seller_skus.sku LIKE :search OR lower(vendoritems.vendortitle) LIKE lower(:search) OR lower(vendorasins.name) LIKE lower(:search) OR vendoritems.asin LIKE :search OR vendoritems.upc LIKE :search  OR lower(vendors.name) LIKE lower(:search)', search: "%#{@search}%")
    inbound_shipments = inbound_shipments.where('lower(outbound_shipments.order_id) LIKE lower(:search) OR lower(outbound_shipments.po_name) LIKE lower(:search)', search: "%#{@smart_keyword}%") if @smart_keyword.present?
    inbound_shipments = inbound_shipments.where('inbound_shipments.user_id = ?', @user_id) if @user_id.present?

    total = inbound_shipments.count
    inbound_shipments = inbound_shipments.page(page_num.to_i).per(per_page.to_i)

    render json: {inbound_shipments: inbound_shipments.as_json(current_user: current_user), total_records: total}, status: 200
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

    shipment_generated_by_user = current_user.warehouse_worker? ? current_user.warehouse_manager : current_user
    inbound_shipments = user.inbound_shipments.where(generated_by_id: shipment_generated_by_user.id).where("shipment_status = 'WORKING'")
    inbound_shipments = inbound_shipments.where(are_cases_required: @are_cases_required) if @are_cases_required == true || @are_cases_required == false
    inbound_shipments = inbound_shipments.left_outer_joins(outbound_shipments: {vendoritem: [:vendor, { seller_sku: :user }, :vendorasin]}).distinct.where('inbound_shipments.destination_fulfillment_center_id LIKE :search OR inbound_shipments.shipment_id LIKE :search OR seller_skus.item_name LIKE :search OR seller_skus.fnsku LIKE :search OR seller_skus.sku LIKE :search OR lower(vendoritems.vendortitle) LIKE lower(:search) OR lower(vendorasins.name) LIKE lower(:search) OR vendoritems.asin LIKE :search OR vendoritems.upc LIKE :search  OR lower(vendors.name) LIKE lower(:search)', search: "%#{@search}%")
    inbound_shipments = inbound_shipments.where('lower(outbound_shipments.order_id) LIKE lower(:search) OR lower(outbound_shipments.po_name) LIKE lower(:search)', search: "%#{@smart_keyword}%") if @smart_keyword.present?

    inbound_shipments = inbound_shipments.where(user_id: @user_id) if @user_id.present?
    total = inbound_shipments.count
    inbound_shipments = inbound_shipments.page(page_num.to_i).per(per_page.to_i)
    filtered_data = []
    inbound_shipments.each do |shipment|
      data = {
        id: shipment.id,
        name: shipment.name,
        shipment_name: shipment.shipment_name,
        shipment_id: shipment.shipment_id,
        destination_fulfillment_center_id: shipment.destination_fulfillment_center_id,
        are_cases_required: shipment.are_cases_required,
        sku_count: shipment.sku_count,
        ship_qty: shipment.ship_qty,
        user_name: user.full_name,
        status: shipment.shipment_status,
        created_at: shipment.created_at.strftime("%B %d, %Y"),
        tranport_content_tmp: shipment.tranport_content_tmp.presence || shipment.latest_transport_plan,
        locations: shipment.shipment_locations.where(user_id: end_user.id),
        disabled_for_user: shipment.disabled_for?(current_user)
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

    if inbound_shipment.disabled_for?(current_user)
      render json: {status: false, message: 'You are not allowed to add to this shipment'}, status: 422
      return
    end

    seller_sku = work_order.vendoritem.seller_sku
    sku = seller_sku.sku

    ((render json: {status: false, message: 'Can\'t add to a shipment because Seller SKU is stranded.'}, status: 422 );return) if seller_sku.stranded?
    final_sku = GenerateTestShipmentPlanService.new(seller_sku.user, seller_sku, 1).generate_shipment_plan
    seller_sku.reload
    ((render json: {status: false, message: "Can't add to existing because Sku status is not ok, and it is #{seller_sku.sku_status}!"}, status: 422);return) unless seller_sku.sku_status == "OK"

    same_product = inbound_shipment.inbound_shipment_items.where(seller_sku:  sku).first
    if same_product
      ((render json: {status: false, message: 'Case quantity is different!'}, status: 422); return) if (inbound_shipment.are_cases_required) && (same_product.quantity_in_case != work_order.case_qty)
      new_qty = work_order.workable_quantity
      shipping_quantity = same_product.quantity_shipped + work_order.workable_quantity
      result = updateshipment(inbound_shipment.id, params[:stage_id],0)
    else
      result = {status:  true}
      new_qty = work_order.workable_quantity
      shipping_quantity = work_order.workable_quantity
    end
    
    if result[:status]
      result = updateshipment(inbound_shipment.id, params[:stage_id], shipping_quantity)
      if result[:status]
        inbound_shipment_item = inbound_shipment.inbound_shipment_items.where(seller_sku:  sku).first_or_create
        inbound_shipment_item.quantity_shipped += new_qty
        inbound_shipment_item.pending_po_id = work_order.pending_po_id
        inbound_shipment_item.seller_sku_id = seller_sku.id
        inbound_shipment_item.save

        work_order.shipment_id = inbound_shipment.shipment_id
        work_order.inbound_shipment_item_id = inbound_shipment_item.id if work_order.inbound_shipment_item.blank?
        work_order.stage_status = "SHIPMENT"
        work_order.in_shipment_quantity += work_order.workable_quantity
        work_order.save
        work_order_detail = work_order.work_order_detail
        if work_order_detail
          work_order_detail.in_shipment_quantity += work_order.workable_quantity
          work_order_detail.save
        end
        work_order.location_item.destroy if work_order.location_item
        # render json: {status: true, message: 'Operations successfully done.', work_order: work_order}, status: 200


        pending_po_index = work_order&.workable&.pending_po_index
        pending_po_index_user = pending_po_index.vendor.user
        units = (work_order.loose_box ? work_order.working_quantity : work_order.box_qty * work_order.case_qty) * work_order.ppo_bundle_quantity
        dashboard = Dashboard.where(dashboard_date: Date.current, user_id: pending_po_index_user.id).first_or_create!
        dashboard.update(in_progress_unit: dashboard.in_progress_unit + units, in_progress_shipment: dashboard.in_progress_shipment + 1)
        if pending_po_index_user.affiliate_manager_id.present?
          if pending_po_index_user.id != pending_po_index_user.affiliate_manager_id
            dashboard = Dashboard.where(dashboard_date: Date.current, user_id: pending_po_index_user.affiliate_manager_id).first
            dashboard.update(in_progress_unit: dashboard.in_progress_unit + units, in_progress_shipment: dashboard.in_progress_shipment + 1)
          end
        end
        if current_user.is_owner_warehouse
          if pending_po_index.company_address_id == current_user.is_owner_warehouse.id
            dashboard = Dashboard.where(dashboard_date: Date.current, user_id: curren_user.id).first
            dashboard.update(in_progress_unit: dashboard.in_progress_unit + units, in_progress_shipment: dashboard.in_progress_shipment + 1)
          end
        end
        render json: {status: true, message: 'Operations successfully done.', work_order: work_order.as_json(current_user: current_user)}, status: 200

      else
        render json: {status: false, message: result[:msg] }, status: 422
      end
    else
      render json: {status: false, message: result[:msg]}, status: 422
    end
  end

  def create_from_plan
    work_order = OutboundShipment.find(params[:stage_id])

    ((render json: {status: false, message: 'Missing Are Case Required parameter!'}, status: 422);return) unless params[:are_cases_required] == true || params[:are_cases_required] == false

    ((render json: {status: false, message: 'Loose work order cannot be ship as pack!'}, status: 422);return) if (work_order.loose_box == true) && params[:are_cases_required] == true
    units = (work_order.loose_box ? work_order.working_quantity : work_order.box_qty * work_order.case_qty) * work_order.ppo_bundle_quantity
    dashboard = Dashboard.where(dashboard_date: Date.current, user_id: current_user.id).first_or_create!
    dashboard.update(in_progress_unit: dashboard.in_progress_unit + units, in_progress_shipment: dashboard.in_progress_shipment + 1)
    if current_user.affiliate_manager_id.present?
      if current_user.id != current_user.affiliate_manager_id
        dashboard = Dashboard.where(dashboard_date: Date.current, user_id: current_user.affiliate_manager_id).first
        dashboard.update(in_progress_unit: dashboard.in_progress_unit + units, in_progress_shipment: dashboard.in_progress_shipment + 1)
      end
    end
    if current_user.is_owner_warehouse && work_order.pending_po_id.present?
      pending_po_index_id = PendingPo.find_by_id(id: work_order.id).pending_po_index_id
      pending_po_index = PendingPoIndex.find_by_id(pending_po_index_id)
      if pending_po_index.present?
        if pending_po_index.vendor.user != current_user
          dashboard = Dashboard.where(dashboard_date: Date.current, user_id: pending_po_index.vendor.user.id).first
          dashboard.update(in_progress_unit: dashboard.in_progress_unit + units, in_progress_shipment: dashboard.in_progress_shipment + 1)
        end
      end
    end
    shipments = []
    work_order.inbound_shipplan_items.each do |plan_item|
      next if work_order.nil? || plan_item.inbound_shipplan.nil?

      result = createshipment(plan_item.inbound_shipplan)
      result[:shipment] = @shipment
      shipments << result
    end
    generate_work_orders(work_order, shipments)

    if (shipments.pluck(:code).include? 422)
      render json: {success: false, message: 'This operation may partially not successful!', work_orders: shipments}, status: 422
    else
      render json: {success: true, message: 'Shippment successfully created.', work_orders: shipments}, status: 200
    end
  end

  def generate_work_orders(work_order, shipments)
    return if shipments.blank?
    work_order_detail = WorkOrderDetail.where(original_work_order_ref: work_order.id).first_or_create
    work_order_detail.update(received_quantity: work_order.received_quantity, in_shipment_quantity: work_order.in_shipment_quantity)
    work_order.update(work_order_detail_id: work_order_detail.id)

    if shipments.pluck(:status).include? true
      work_order.update(loose_box: !params[:are_cases_required], working_quantity: work_order.loose_box ? work_order.working_quantity : work_order.box_qty * work_order.case_qty)
    end
    work_order.reload
    shipments.each do |shipment|
      if shipment[:status]
        shipment[:shipment].inbound_shipment_items.each do |is_item|
          work_order.sync_quantities_on_create_shipment(shipment, is_item, work_order_detail, shipments.count, current_user)
        end
        shipment.delete(:shipment)
      end
    end
    if work_order.loose_box
      work_order.update(working_quantity: work_order.workable_quantity)
      units = (work_order.working_quantity * work_order.ppo_bundle_quantity.to_i)
      work_order.location_item.update(sellable_quantity: units) if work_order.location_item
    else
      work_order.update(box_qty: work_order.workable_quantity/work_order.case_qty)
      units = ((work_order.box_qty * work_order.case_qty) * work_order.ppo_bundle_quantity.to_i)
      work_order.location_item.update(sellable_quantity: units) if work_order.location_item
    end

  end

  def update_shipment_item
    ((render json: {success: true, message: 'Missing Parameters!'}, status: 200);return) if [params[:shipment_item_id], params[:quantity], params[:stage_id]].any?(&:blank?)

    shipment_item = InboundShipmentItem.find_by(id: params[:shipment_item_id])
    ((render json: {success: false, message: 'Shipment Item Does not Exsit!'}, status: 422); return) if shipment_item.blank?
    ((render json: {success: false, message: 'Quantity must be greater than the previous quantity!'}, status: 422); return) if (shipment_item.quantity_shipped > params[:quantity].to_i)

    shipment = shipment_item.inbound_shipment
    work_order = OutboundShipment.find_by(id: params[:stage_id])
    ((render json: {success: false, message: 'Work Order Does not Exsit!'}, status: 422); return) if work_order.blank?
    sku = work_order.vendoritem.seller_sku.sku
    quantity = params[:quantity].to_i

    ((render json: {success: false, message: 'Shippment not present against this plan!'}, status: 422); return) if shipment.blank?

    ((render json: {success: false, message: 'Quantity cannot be more then received quantity!'}, status: 401); return) if quantity > work_order.work_order_detail.received_quantity
    result = updateshipment(shipment.id, params[:stage_id], 0)
    if result[:status]
      result = updateshipment(shipment.id, params[:stage_id], quantity)
      if result[:status]
        work_order.sync_quantities_on_update_shipment_item(shipment_item, quantity)

        original_work_order = OutboundShipment.find_by_id(work_order.work_order_detail.original_work_order_ref)
        if original_work_order.present?
          if original_work_order.loose_box
            original_work_order.update(working_quantity: work_order.workable_quantity)
            units = (original_work_order.working_quantity * original_work_order.ppo_bundle_quantity.to_i)
            original_work_order.location_item.update(sellable_quantity: units) if original_work_order.location_item
          else
            original_work_order.update(box_qty: work_order.workable_quantity/work_order.case_qty)
            units = ((original_work_order.box_qty * original_work_order.case_qty) * original_work_order.ppo_bundle_quantity.to_i)
            original_work_order.location_item.update(sellable_quantity: units) if original_work_order.location_item
          end
        end
        render json: {success: true, message: 'Shippment successfully updated.', work_orders: OutboundShipment.where.not(shipment_id: nil).where(work_order_detail_id: work_order.work_order_detail_id)}, status: 200
      else
        render json: {success: false, message: 'Failed to update the quantity of shipment item.'}, status: 422
      end
    else
      render json: {success: false, message: 'Failed to update the quantity of shipment item.'}, status: 422
    end
  end

  def map_filters(filters_hash)
    return if filters_hash.blank? || filters_hash[:filters].blank?
    search_query = "true"
    filters_hash[:filters].each do |filter|
      case filter[:field]
      when "keyword"
        @search = filter[:value]
        search_query +=  " AND " + "( inbound_shipments.destination_fulfillment_center_id LIKE '%#{filter[:value]}%' OR inbound_shipments.shipment_id LIKE '%#{filter[:value]}%')"
      when "user_id"
        @user_id = filter[:value]
        search_query +=  " AND " + "user_id = #{filter[:value]}"
      when "are_cases_required"
        @are_cases_required = filter[:value]
        search_query +=  " AND " + "are_cases_required = %#{filter[:value]}%"
      when "shipment_status"
        @shipment_status = filter[:value]
        search_query +=  " AND " + "shipment_status = %#{filter[:value]}%"
      when "smart_keyword"
        @smart_keyword = filter[:value]
      end
    end
    search_query
  end

  def users
    if current_user.admin?
      @users = User.joins(:inbound_shipments).distinct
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

  def removeitem
    inbound_shipment_item = InboundShipmentItem.find_by_id(params[:id])
    ((render json: {status: false, message: 'Shipment Item Not Found!'}, status: 404);return) if inbound_shipment_item.nil?
    inbound_shipment = inbound_shipment_item.inbound_shipment
    work_orders = inbound_shipment_item.outbound_shipments

    ((render json: {status: false, message: 'You can remove item from working shipment only!'}, status: 422);return) unless inbound_shipment.shipment_status == "WORKING"
    ((render json: {status: false, message: 'Related Stage Item is not present!.'}, status: 404);return) if work_orders.first.blank?
    ((render json: {status: false, message: 'Shipment is not valid!'}, status: 422);return) if inbound_shipment.nil?

    units = 0
    work_orders.each do |work_order|
      units += (work_order.loose_box ? work_order.working_quantity : work_order.box_qty * work_order.case_qty) * work_order.ppo_bundle_quantity
    end
    pending_po_index = inbound_shipment_item&.outbound_shipment&.workable&.pending_po_index
    pending_po_index_user = pending_po_index&.vendor&.user

    dashboard = Dashboard.where(dashboard_date: Date.current, user_id: pending_po_index_user.id).first_or_create!
    dashboard.update(in_progress_unit: dashboard.in_progress_unit - units, in_progress_shipment: dashboard.in_progress_shipment - 1)
    if pending_po_index_user.affiliate_manager_id.present?
      if pending_po_index_user.id != pending_po_index_user.affiliate_manager_id
        dashboard = Dashboard.where(dashboard_date: Date.current, user_id: pending_po_index_user.affiliate_manager_id).first
        dashboard.update(in_progress_unit: dashboard.in_progress_unit - units, in_progress_shipment: dashboard.in_progress_shipment - 1)
      end
    end
    if current_user.is_owner_warehouse
      if pending_po_index.company_address_id == current_user.is_owner_warehouse.id
        dashboard = Dashboard.where(dashboard_date: Date.current, user_id: curren_user.id).first
        dashboard.update(in_progress_unit: dashboard.in_progress_unit - units, in_progress_shipment: dashboard.in_progress_shipment - 1)
      end
    end
    result = updateshipment(inbound_shipment.id, work_orders.first.id, 0)
    if result[:status]
      inbound_shipment_item.sync_internal_storage_quantity
      inbound_shipment_item.destroy
      work_orders.update_all(shipment_id: "", stage_status: "RECEIVED", in_shipment_quantity: 0, work_order_detail_id: nil, inbound_shipment_item_id: nil, removal_label_status: nil)
      render json: {status: true, message: "Shipment Item destroyed successfully!"}, status: 200
    else
      render json: {status: false, message: result[:msg]}, status: 422
    end
  end

  def print_mix_fba_labels
    shipment = InboundShipment.find(params[:id])
    transport_content = shipment.latest_transport_plan

    ((render json: {success: true, message: "Related shipment doesn't have any Transport Plan Information (Shipment Type, Is Par-terned and Carrier Name) attached to it, You can attach using following page!", link: "/inbound_shipments/#{shipment.id}"}, status: 404);return) if transport_content.blank?

    ((render json: {success: true, message: "This operation is only available on production!"}, status: 422);return) unless Rails.env.production?
    ((render json: {success: true, message: "Labels cannot be printed for this shipment as it does not belong to your current warehouse!"}, status: 422);return) if shipment.disabled_for?(current_user)

    start_and_end_indexes = shipment.setup_sid_label_count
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
            File.open("public/#{current_user.id}/mix_box_labels.pdf", 'wb') do |f|
              f << file.get_input_stream.read
            end
            send_file(
              generate_pdf(start_and_end_indexes),
              file_name: "mix_box_labels.pdf",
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

  def print_mix_fba_labels_for_new_users
    shipment = InboundShipment.find(params[:id])
    transport_content = shipment.latest_transport_plan

    ((render json: {success: true, message: "Related shipment doesn't have any Transport Plan Information (Shipment Type, Is Par-terned and Carrier Name) attached to it, You can attach using following page!", link: "/inbound_shipments/#{shipment.id}"}, status: 404);return) if transport_content.blank?

    ((render json: {success: true, message: "This operation is only available on production!"}, status: 422);return) unless Rails.env.production?
    ((render json: {success: true, message: "Labels cannot be printed for this shipment as it does not belong to your current warehouse!"}, status: 422);return) if shipment.disabled_for?(current_user)

    start_and_end_indexes = shipment.setup_sid_label_count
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
        Dir.mkdir("public/#{current_user.id}/mix_2d_labels") unless File.exists?("public/#{current_user.id}/mix_2d_labels")
        base64_file = params[:file].tempfile.open.read
        mix_2d_label = Rails.root.join('public', current_user.id.to_s, 'mix_2d_labels', "#{shipment.shipment_id}.pdf")
        File.open(Rails.root.join('public', current_user.id.to_s, 'mix_2d_labels', "#{shipment.shipment_id}.pdf"), 'wb') do |file|
          file.write(base64_file)
        end

        Zip::File.open("Output.zip") do |zipfile|
          zipfile.each do |file|
            File.open("public/#{current_user.id}/mix_box_labels.pdf", 'wb') do |f|
              f << file.get_input_stream.read
            end
            shipment_labels = generate_pdf(start_and_end_indexes)
            resize_pdf("public/#{current_user.id}/mix_shipment_labels.pdf")
            combined_labels = merge_content("public/#{current_user.id}/mix_shipment_labels.pdf", mix_2d_label)

            system("hexapdf batch 'optimize --force --object-streams delete {} {}' public/#{current_user.id}/mix_shipment_labels.pdf")
            s3_object = S3_BUCKET.put_object({ key: combined_labels, body: open(combined_labels, 'rb'), acl: 'public-read'})
            render json: {s3_file_link: s3_object.public_url, success: true, message: "Generate and pushed successfully!"}, status: 200
          end
        end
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

  def merge_content(shipment_labels, mix_2d_label)
    pdf = CombinePDF.new
    product_label = CombinePDF.load(mix_2d_label).pages[0]
    CombinePDF.load(shipment_labels).pages.each_with_index do |page, i|
      page.resize([0, 0, 304, 1050], false)
      page << product_label
      pdf << page
    end
    pdf.save "public/#{current_user.id}/mix_shipment_labels.pdf"
    final_pdf = CombinePDF.load("public/#{current_user.id}/mix_shipment_labels.pdf")
    final_pdf.pages.each do |page|
      page.resize([0,0,288,432], false)
    end
    final_pdf.save("public/#{current_user.id}/mix_shipment_labels.pdf")
    "public/#{current_user.id}/mix_shipment_labels.pdf"
  end

  def locations
    params[:filters_hash] = JSON.parse(params[:filters_hash])
    query = map_filters(params[:filters_hash])

    locations = end_user.shipment_locations.left_outer_joins(inbound_shipment: :user).where("shipment_locations.location_number LIKE '%#{@search}%' OR inbound_shipments.destination_fulfillment_center_id LIKE '%#{@search}%' OR inbound_shipments.shipment_id LIKE '%#{@search}%'")
    locations = locations.where(inbound_shipment_id: nil) if params[:available_locations_only] == "true"
    locations = locations.where(inbound_shipments: { user_id: @user_id} ) if @user_id.present?

    render json: {locations: locations}, status: 200
  end

  def add_location
    shipment = InboundShipment.find_by_id(params[:id])
    ((render json: {success: false, message: 'Shipment Not Found!'}, status: 404);return) if shipment.blank?
    ((render json: {success: false, message: 'Only working shipment can be assign to a location!'}, status: 422);return) unless shipment.shipment_status == 'WORKING'
    location = end_user.shipment_locations.find_by_id(params[:shipment_location_id])
    user_ids = shipment.shipment_locations.pluck(:user_id)
    ((render json: {success: false, message: 'Shipment is already attached to location by other wearhouse!'}, status: 422);return) if (user_ids.present? && [current_user.id] != user_ids)
    ((render json: {success: false, message: 'Shipment Location Not Found!'}, status: 404);return) if location.blank?
    ((render json: {success: false, message: 'Already assigned to other shipment!'}, status: 422);return) if location.inbound_shipment_id.present?
    ((render json: {success: false, message: 'Cannot add to location as this shipment does not belong to your warehouse!'}, status: 422);return) if shipment.disabled_for?(current_user)

    if location.present?
      location.update(inbound_shipment_id: shipment.id)
      location.update(assigned_by: current_user.id)
      render json: {shipment: shipment, message: "Location assigned successfully!"}, status: 200
    else
      render json: {success: false, message: "Location not available!"}, status: 422
    end
  end

  def generate_location
    end_user.shipment_locations.where(location_number: (end_user.shipment_locations.count+1)).first_or_create
    render json: {success: true, message: "Location created successfully!"}, status: 200
  end

  def release_locations
    shipment = InboundShipment.find_by_id(params[:id])
    ((render json: {success: false, message: 'Shipment Not Found!'}, status: 404);return) if shipment.blank?
    if ["CLOSED", "DELETED", "SHIPPED", "DELIVERED", "CANCELLED"].include? shipment.shipment_status
      shipped_units_and_shipments_for_release_location(shipment)
      shipment.shipment_locations.update(inbound_shipment_id: nil, assigned_by: nil)
      ((render json: {success: true, message: "Shipment mark as SHIPPED and Locations have been released!"}, status: 200);return)
    end
    transport_plan = shipment.latest_transport_plan
    ((render json: {success: false, message: 'Shipment is not shipable!'}, status: 422);return) if transport_plan.blank? || !(transport_plan.shipable?)
    if shipment.user.declined_invoices_present? and !(shipment.user.is_owner_repricer?) and !(shipment.user.email == 'andrtlinn@gmail.com')
      UserMailer.notify_recieving_blocked(shipment.user).deliver_now
      ((render json: {success: false, message: "Shipment cannot be marked as shipped because of declined payments for Shipment Invoices!"}, status: 422);return)
    end

    response = TransportContentService.new(nil, shipment.shipment_id).mark_as_shipped
    if response[:success]
      user = shipment.user
      shipped_units_and_shipments_for_release_location(shipment)
      sku_count = shipment.inbound_shipment_items.count
      total_units = shipment.inbound_shipment_items.sum(:quantity_shipped)
      shipment.generate_invoice
      shipment.generate_shipment_invoice
      shipment.shipment_locations.update(inbound_shipment_id: nil, assigned_by: nil)
      shipment.outbound_shipments.update(removal_label_status: "HIDDEN")
      UserMailer.shipment_mark_as_shipped_notification(user, sku_count, total_units, shipment.shipment_id).deliver_now
      render json: {success: true, message: "Shipment mark as SHIPPED and Locations have been released!"}, status: 200
    else
      render json: {success: false, message: response[:error].to_s}, status: 422
    end
  end


  def shipped_units_and_shipments_for_release_location(shipment)
    units = 0
    shipment.inbound_shipment_items.each do |shipped|
      units += shipped.quantity_shipped  * shipment.outbound_shipments.last.ppo_bundle_quantity
    end
    pending_po_index = shipment&.outbound_shipments&.last&.workable&.pending_po_index
    pending_po_index_user = shipment.user
    if pending_po_index_user.present?
      dashboard = Dashboard.where(dashboard_date: Date.current, user_id: pending_po_index_user.id).first_or_create!
      dashboard.update(shipped_unit: dashboard.shipped_unit + units, shipped_shipment: dashboard.shipped_shipment + 1)
      if pending_po_index_user.affiliate_manager_id.present?
        if pending_po_index_user.id != pending_po_index_user.affiliate_manager_id
          dashboard = Dashboard.where(dashboard_date: Date.current, user_id: pending_po_index_user.affiliate_manager_id).first
          dashboard.update(shipped_unit: dashboard.shipped_unit + units, shipped_shipment: dashboard.shipped_shipment + 1)
        end
      end
    end
    if current_user.is_owner_warehouse
      if current_user.role_id == 3 && shipment.generated_by_id == current_user.id && shipment.generated_by_id != shipment.user_id
        dashboard = Dashboard.where(dashboard_date: Date.current, user_id: current_user.id).first
        dashboard.update(shipped_unit: dashboard.shipped_unit + units, shipped_shipment: dashboard.shipped_shipment + 1)
      end
    end
  end




  def create_from_ppo_plan
    pending_po = PendingPo.find(params[:pending_po_id])
    pending_po_index_id = pending_po.pending_po_index.id
    ((render json: {success: false, message: "No more quantity available for shipment!"}, status: 422);return) if pending_po.quantity_available_for_shipment <= 0

    ((render json: {success: false, message: "Doesn't exist any plan item!"}, status: 422);return) if pending_po.inbound_shipplan_items.blank?
    pending_po.pending_po_index.update(for_bulk_shipment: true)

    shipments = []
    pending_po.inbound_shipplan_items.each do |plan_item|
      next if pending_po.nil? || plan_item.inbound_shipplan.nil?
      result = createshipment(plan_item.inbound_shipplan, true, pending_po_index_id)
      result[:shipment] = @shipment
      shipments << result
    end
    pending_po.reload
    pending_po.in_shipment_quantity = pending_po.inbound_shipment_items.sum(:quantity_shipped)
    pending_po.save

    if (shipments.pluck(:code).include? 422)
      render json: {success: false, message: 'This operation may partially not successful!', pending_po: pending_po}, status: 422
    else
      render json: {success: true, message: 'Shippment successfully created.', pending_po: pending_po}, status: 200
    end
  end

  def add_item_into_shipment_by_ppo
    ((render json: {success: false, message: 'Missing stage id!'}, status: 422);return) if params[:pending_po_id].blank?

    shipment_id = params[:shipment_id]
    pending_po = PendingPo.find(params[:pending_po_id])
    if pending_po.nil?
      render json: {status: false, message: 'Pending Po is not valid.'}, status: 422
      return
    end
    inbound_shipment = InboundShipment.find(shipment_id)

    if inbound_shipment.nil?
      render json: {status: false, message: 'Shipment is not valid'}, status: 422
      return
    end

    seller_sku = pending_po.vendoritem.seller_sku
    sku = seller_sku.sku

    ((render json: {status: false, message: "Can't add to existing because Sku status is not ok, and it is #{seller_sku.sku_status}!"}, status: 422);return) unless seller_sku.sku_status == "OK"

    same_product = inbound_shipment.inbound_shipment_items.where(seller_sku:  sku).first
    if same_product
      new_qty = pending_po.quantity_available_for_shipment
      shipping_quantity = same_product.quantity_shipped + new_qty
      result = updateshipment(inbound_shipment.id, params[:pending_po_id], 0, true)
    else
      result = {status:  true}
      new_qty = pending_po.quantity_available_for_shipment
      shipping_quantity = new_qty
    end

    if result[:status]
      result = updateshipment(inbound_shipment.id, params[:pending_po_id], shipping_quantity, true)
      if result[:status]
        inbound_shipment_item = inbound_shipment.inbound_shipment_items.where(seller_sku:  sku).first_or_create
        inbound_shipment_item.quantity_shipped += new_qty
        inbound_shipment_item.quantity_in_case = ((pending_po.case_quantity || 1)/(pending_po.bundle_quantity || 1)) || 1
        inbound_shipment_item.pending_po_id = pending_po.id
        inbound_shipment_item.seller_sku_id = seller_sku.id
        inbound_shipment_item.save

        pending_po.in_shipment_quantity += new_qty
        pending_po.save

        render json: {status: true, message: 'Operations successfully done.', pending_po: pending_po}, status: 200
      else
        render json: {status: false, message: 'Failed to add the quantity of shipment item.'}, status: 422
      end
    else
      render json: {status: false, message: result[:msg]}, status: 422
    end
  end

  def print_bulk_items_fba_labels
    shipment = InboundShipment.find_by_id(params[:id])

    ((render json: {success: true, message: "Shipment not present!"}, status: 404);return) if shipment.nil?

    transport_content = shipment.latest_transport_plan

    ((render json: {success: true, message: "Related shipment doesn't have any Transport Plan Information (Shipment Type, Is Par-terned and Carrier Name) attached to it, You can attach using following page!", link: "/inbound_shipments/#{shipment.id}"}, status: 404);return) if transport_content.blank?

    ((render json: {success: true, message: "This operation is only available on production!"}, status: 422);return) unless Rails.env.production?

    transport_content.update(box_count: shipment.shipment_label_box_count_by_ppo() )
    begin
      transport_content.generate_transport_content_on_amazon()
      response = transport_content.generate_label_request()
      if response[:success]
        decoded_string = Base64.decode64(response[:base64_pdf])
        zip_file = File.open("Output.zip", "wb") do |f|
          f.write(decoded_string)
        end

        Zip::File.open("Output.zip") do |zipfile|
          zipfile.each do |file|
            File.open('public/bulk_box_labels.pdf', 'wb') do |f|
              f << file.get_input_stream.read
            end
            send_file(
              "public/bulk_box_labels.pdf",
              file_name: "bulk_box_labels.pdf",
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

  def add_items_into_shipment_by_ppoi
    pending_po_index = PendingPoIndex.find_by_id(params[:pending_po_index_id])
    ((render json: {status: false, message: 'Pending Po is not valid.'}, status: 422);return) if pending_po_index.nil?

    inbound_shipment = InboundShipment.find_by_id(params[:id])
    ((render json: {status: false, message: 'Shipment is not valid'}, status: 422);return) if inbound_shipment.nil?

    invalid_items = []
    inbound_shipment_items = []
    pending_pos = []
    update_prepinstructions(pending_po_index.pending_pos.map{|po| po.vendoritem.seller_sku_id})

    pending_po_index.pending_pos.each do |pending_po|
      next if pending_po.quantity_available_for_shipment <= 0

      seller_sku = pending_po.vendoritem.seller_sku
      sku = seller_sku.sku
      ((invalid_items << {seller_sku: sku, reason: "Status not OK! #{seller_sku.sku_status}", pending_po_id: pending_po[:pending_po_id]});next) if (Rails.env.development? || Rails.env.staging?) && seller_sku.sku_status != "OK"

      same_product = inbound_shipment.inbound_shipment_items.where(seller_sku:  sku).first

      prep_details = []
      prep_instructions = pending_po.vendoritem.seller_sku.prepinstruction
      if prep_instructions.present?
        prep_instructions.split(',').each do |prep|
          prep_detail = {
            prep_instruction: prep,
            prep_owner: "SELLER"
          }
          prep_details << prep_detail
        end
        if same_product
          new_qty = pending_po.quantity_available_for_shipment
          shipping_quantity = same_product.quantity_shipped + new_qty
        else
          new_qty = pending_po.quantity_available_for_shipment
          shipping_quantity = new_qty
        end

        inbound_shipment_item = {
          seller_sku: pending_po.vendoritem.sellersku,
          quantity_shipped: shipping_quantity
        }
        pending_pos << { seller_sku: pending_po.vendoritem.sellersku, pending_po_id: pending_po.id, available_quantity: pending_po.quantity_available_for_shipment, case_quantity: pending_po.case_quantity, bundle_quantity: pending_po.bundle_quantity}
        inbound_shipment_items << inbound_shipment_item
      else
        invalid_items << {seller_sku: sku, reason: "Prep Instructions are not present!", pending_po_id: pending_po[:pending_po_id]}
      end

    end
    items_count = inbound_shipment_items.count
    iteration = 0
    result = {}
    while true
      break if inbound_shipment_items.count == 0
      break if iteration > items_count

      result = update_bulk_items_in_shipment(inbound_shipment.id, inbound_shipment_items)
      break if result[:status]

      sku = extract_string(result[:msg], "sku=", ",")
      reason = extract_string(result[:msg], "reason=", "]")&.delete(")")
      reason = extract_string(result[:msg], "Reason:", "]")&.delete(")") if reason.blank?

      inbound_shipment_items.delete_if { |h| h[:seller_sku] == sku }
      pending_po = pending_pos.find {|ppo| ppo[:seller_sku] == sku }
      invalid_items << {seller_sku: sku, reason: reason, pending_po_id: pending_po ? pending_po[:pending_po_id] : nil }
      iteration += 1
    end

    inbound_shipment_items.each do |item|
      pending_po = pending_pos.find {|ppo| ppo[:seller_sku] == item[:seller_sku] }
      seller_sku = SellerSku.find_by(sku: item[:seller_sku])
      inbound_shipment_item = inbound_shipment.inbound_shipment_items.where(seller_sku:  item[:seller_sku]).first_or_create
      inbound_shipment_item.quantity_shipped += item[:quantity_shipped]
      inbound_shipment_item.pending_po_id = pending_po[:pending_po_id]
      inbound_shipment_item.quantity_in_case = ((pending_po[:case_quantity] || 1)/(pending_po[:bundle_quantity] || 1)) || 1
      inbound_shipment_item.seller_sku_id = seller_sku&.id
      inbound_shipment_item.save

      ppo = PendingPo.find(pending_po[:pending_po_id])
      ppo.in_shipment_quantity += pending_po[:available_quantity]
      ppo.save
    end

    message, status = invalid_items.count > 0 ? ["This operation may be partially successful, Please check the reason from invalid items list", 200] : ["Operation Completed.", 200]
    render json: {status: true, message: message, pending_po_index: pending_po_index.as_json(include_pending_po: true), invalid_items: invalid_items}, status: status
  end

  def un_assign_locations
    shipment = InboundShipment.find_by_id(params[:id])
    ((render json: {success: false, message: 'Shipment Not Found!'}, status: 404);return) if shipment.blank?
      units = 0
      shipment.inbound_shipment_items.each do |shipped|
        units += shipped.quantity_shipped  * shipped.outbound_shipments.last.ppo_bundle_quantity
      end
      pending_po_index = shipment&.outbound_shipments&.last&.workable&.pending_po_index
      pending_po_index_user = shipment.user

      dashboard = Dashboard.where(dashboard_date: Date.current, user_id: pending_po_index_user.id).first_or_create!
      dashboard.update(in_progress_unit: dashboard.in_progress_unit - units, in_progress_shipment: dashboard.in_progress_shipment - 1)
      if pending_po_index_user.affiliate_manager_id.present?
        if pending_po_index_user.id != pending_po_index_user.affiliate_manager_id
          dashboard = Dashboard.where(dashboard_date: Date.current, user_id: pending_po_index_user.affiliate_manager_id).first
          dashboard.update(in_progress_unit: dashboard.in_progress_unit - units, in_progress_shipment: dashboard.in_progress_shipment - 1)
        end
      end
      if current_user.is_owner_warehouse
        if pending_po_index.present?
          if pending_po_index.company_address_id == current_user.is_owner_warehouse.id
            dashboard = Dashboard.where(dashboard_date: Date.current, user_id: curren_user.id).first
            dashboard.update(in_progress_unit: dashboard.in_progress_unit - units, in_progress_shipment: dashboard.in_progress_shipment - 1)
          end
        end
      end
    shipment.shipment_locations.update(inbound_shipment_id: nil, assigned_by: nil)
    render json: {success: true, message: "Locations have been released!"}, status: 200
  end

  def update_shipment_item_by_ppo
    ((render json: {success: true, message: 'Missing Parameters!'}, status: 200);return) if [params[:shipment_item_id], params[:quantity], params[:pending_po_id]].any?(&:blank?)

    shipment_item = InboundShipmentItem.find(params[:shipment_item_id])
    ((render json: {success: false, message: 'Quantity must be greater than the previous quantity!'}, status: 422); return) if (shipment_item.quantity_shipped > params[:quantity].to_i)

    shipment = shipment_item.inbound_shipment
    pending_po = PendingPo.find(params[:pending_po_id])
    sku = pending_po.vendoritem.seller_sku.sku
    quantity = params[:quantity].to_i

    ((render json: {success: false, message: 'Shippment not present against this plan!'}, status: 422); return) if shipment.blank?

    # ((render json: {success: false, message: 'Quantity cannot be more then received quantity!'}, status: 401); return) if quantity > pending_po.received_quantity
    result = updateshipment(shipment.id, params[:pending_po_id], 0, true)
    if result[:status]
      result = updateshipment(shipment.id, params[:pending_po_id], quantity, true)
      if result[:status]
        increased_quantity = (quantity - shipment_item.quantity_shipped)
        shipment_item.quantity_shipped += increased_quantity
        shipment_item.save

        pending_po.in_shipment_quantity += increased_quantity
        pending_po.save
        render json: {success: true, message: 'Shippment successfully updated.', pending_po: pending_po}, status: 200
      else
        render json: {success: false, message: 'Failed to update the quantity of shipment item.'}, status: 422
      end
    else
      render json: {success: false, message: 'Failed to update the quantity of shipment item.'}, status: 422
    end
  end

  def sync_shipments
    @user = User.find_by(id: params[:id]) || current_user
    PullInboundShipmentWorker.new.parse_user_shipments @user
    render json: {
      success: true,
      message: "Synced shipments for #{@user.full_name}"
    }, status: 200
  end

  def export_for_expiry_dates
    inbound_shipments = InboundShipment.where(id: params[:shipment_id])
    file_path = GenerateFileOutputService.generate_shipments_export(inbound_shipments)
    render json: {
      file_path: file_path
    }
  end

  private

  def extract_string(string, start_f, end_t)
    string[/#{start_f}(.*?)#{end_t}/m, 1]
  end

  #shipment_id => inbound_shipment, stage_id => outbound_shipment, qty => shipped_qty
  def updateshipment(shipment_id, stage_id, qty, by_ppo = false)
    work_order = by_ppo ? PendingPo.find(stage_id) : OutboundShipment.find(stage_id)
    shipment = InboundShipment.find(shipment_id)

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
      :quantity_shipped => qty
    }
    inbound_shipment_item[:quantity_in_case] = work_order.case_qty if (by_ppo == false) && (shipment.are_cases_required)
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
      error_message = error.message
      error_message = "This ITEM cannot be shipped to this location. Please create a NEW shipment" if error_message.include?("NOT_ELIGIBLE_FC_FOR_ITEM")
      return {status: false, msg: error_message}
    end
    return {status: true, msg: ''}
  end

  def createshipment(ship_plan, by_ppo = false, pending_po_index_id = nil)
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
      merchant_id: user.seller_id.to_s.upcase,
      aws_access_key_id: $mws_developer_id,
      auth_token: user.mws_access_token,
      aws_secret_access_key: $mws_developer_secret)

    inbound_shipment_items = []
    ship_plan.inbound_shipplan_items.each do |item|
      prep_details = []
      if by_ppo
        prepinstruction = item.pending_po.vendoritem.seller_sku.prepinstruction
        seller_sku = item.pending_po.vendoritem.sellersku
        case_qty = item.case_qty
      else
        prepinstruction = item.outbound_shipment.vendoritem.seller_sku.prepinstruction
        seller_sku = item.outbound_shipment.vendoritem.sellersku
        case_qty = item.outbound_shipment.case_qty
      end
      prepinstruction.split(',').each do |prep|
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
        seller_sku: seller_sku,
        quantity_shipped: item.ship_qty
      }
      inbound_shipment_item[:quantity_in_case] = case_qty if ship_plan.are_cases_required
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
        @shipment.update(pending_po_index_id: pending_po_index_id) if pending_po_index_id
        generated_by_id = current_user.warehouse_worker? ? current_user.warehouse_manager_id : current_user.id
        @shipment.update(generated_by_id: generated_by_id)
        @shipment.copy_from_plan(ship_plan)
        if (by_ppo == false)
          location = end_user.shipment_locations.latest_available_location
          locations_count = end_user.shipment_locations.count
          location = (location.present?) ? location : end_user.shipment_locations.where(location_number: (locations_count+1)).first_or_create
          location.update(inbound_shipment_id: @shipment.id)
          location.update(assigned_by: current_user.id)
        end
        ship_plan.inbound_shipplan_items.each do |item|
          if by_ppo
            item_sku = item.try(:pending_po).try(:vendoritem).try(:seller_sku).try(:sku)
            seller_sku_id = item.try(:pending_po).try(:vendoritem).try(:seller_sku).try(:id)
          else
            item_sku = item.try(:outbound_shipment).try(:vendoritem).try(:seller_sku).try(:sku)
            seller_sku_id = item.try(:outbound_shipment).try(:vendoritem).try(:seller_sku).try(:id)
          end

          if item_sku.blank?
            next
          end
          shipment_item = @shipment.inbound_shipment_items.where(seller_sku: item_sku).first_or_create
          shipment_item.seller_sku = item_sku
          shipment_item.quantity_shipped += item.ship_qty
          shipment_item.quantity_in_case = item.case_qty
          shipment_item.quantity_received = 0
          shipment_item.expired_date = item.try(:outbound_shipment).try(:expired_date)
          shipment_item.pending_po_id = by_ppo ? item.try(:pending_po).try(:id) : item&.outbound_shipment&.pending_po_id
          shipment_item.seller_sku_id = seller_sku_id
          shipment_item.save

          # work_order = item.outbound_shipment
          # unless work_order.nil?
          #   work_order.stage_status = "SHIPMENT"
          #   work_order.shipment_id = shipment_id
          #   work_order.shipment_item_id = shipment_item.id

          #   work_order.save
          # end
        end
        @shipment.update(inbound_shipment_params)
        ship_plan.destroy
      end
    rescue Exception => error
      UserMailer.shipment_fail_on_2d_barcode(user).deliver_now if error.message.include? "2D_BARCODE"
      ship_plan.destroy if (parse_exception_message(error).to_s.include? "Please provide the same PrepInstruction")
      return {status: false, message: parse_exception_message(error), code: 422}
    end
    @shipment.generate_transport_content(by_ppo)
  end



  def update_bulk_items_in_shipment(shipment_id, inbound_shipment_items)
    shipment = InboundShipment.find(shipment_id)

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

    begin
      if Rails.env.production?
        result = client.update_inbound_shipment(shipment.shipment_id, inbound_shipment_header, inbound_shipment_items).parse
        puts "updateshipment_result #{result}"
      end
    rescue Exception => error
      puts "updateshipment_error #{error.message}"
      puts inbound_shipment_items
      return {status: false, msg: error.message}
    end
    return {status: true, msg: ''}
  end

  def parse_exception_message(error)
    if error.message.include? "2D_BARCODE"
      "It seems like you haven't enrolled in FBA 2D Barcode program."
    else
      error.message
    end
  end

  def check_environment
    ((render json: {success: false, message: 'Not available in development environment'}, status: 401); return) if Rails.env.development?
  end

  def generate_pdf(indexs)
    pages = CombinePDF.load("public/#{current_user.id}/mix_box_labels.pdf").pages
    pdf = CombinePDF.new
    pdf << pages.last
    pdf.save("public/#{current_user.id}/mix_shipment_labels.pdf")
  "public/#{current_user.id}/mix_shipment_labels.pdf"
  end



  def inbound_shipment_params
    params.require(:inbound_shipment).permit(
      :id,
      tranport_content_tmp: [
        :delivery_by_amazon,
        :shipment_type,
        :carrier,
        :tracking_id,
        :name,
        :email,
        :phone,
        :fax,
        :box_count,
        :frieght_class,
        :frieght_read_date,
        :total_weight,
        :declared_value,
        :pro_number,
        :shipping_fee
      ]
    )
  end

end
