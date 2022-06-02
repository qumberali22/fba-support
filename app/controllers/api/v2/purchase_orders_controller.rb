class Api::V2::PurchaseOrdersController < ActionController::API
  before_action :authenticate_user!
  include ::SellerSkusHelper
  def index

  end

  def update
    po = Po.find(params[:id])
    po.update(purchase_order_params)
    render json: {success: true, po: po.as_json}
  end

  def vendors_with_pos
    user = current_user.warehouse_worker? ? current_user.warehouse_manager : current_user
    vendors = user.vendors.joins(pos: [vendoritem: :vendorasin]).distinct.select("vendors.id", "vendors.name", "vendors.po_order_skus_info", "vendors.auto_po_order_skus_info", "vendors.po_order_qty_info", "vendors.auto_po_order_qty_info", "vendors.po_order_costs_info", "vendors.auto_po_order_costs_info", "vendors.po_order_profit_info", "vendors.auto_po_order_profit_info", "vendors.auto_po_order_profit_info")
    params[:filters_hash] = JSON.parse(params[:filters_hash])
    query = FiltersService.generate_query(params[:filters_hash], "vendors")
    if params[:filters_hash][:sortOptions].present?
      column = params[:filters_hash][:sortOptions].first[0]
      sort_type = params[:filters_hash][:sortOptions].first[1]
      vendors = vendors.order("#{column} #{sort_type}")
    else
      vendors = vendors.where(query).order("auto_po_order_profit_info DESC")
    end
    render json: {
      vendors: vendors.page(params[:page] || 1).per(params[:per] || 10),
      total_records: vendors.count
    }
  end

  def by_vendor
    @vendor = Vendor.find_by(id: params[:id])
    ((render json: {success: false, message: "Vendor Not found!"}, status: 404);return) if @vendor.blank?

    pos = Po.joins(vendoritem: :vendorasin).where("vendoritems.vendor_id =?", @vendor.id).with_feed.joins("LEFT JOIN seller_skus ON vendoritems.seller_sku_id = seller_skus.id")
    params[:filters_hash] = JSON.parse(params[:filters_hash])
    # PoRefreshService.new(@vendor.id).refresh_current_po
    query = FiltersService.generate_query(params[:filters_hash], "pos")
    pos = pos.where(query)
    if params[:uploaded_or_reorders] == "Only Uploaded"
      pos = pos.where(automatic_generated: false)
    elsif params[:uploaded_or_reorders] == "Only Reorders"
      pos = pos.where(automatic_generated: true)
    end

    days_of_sale = (params[:days_of_sale].presence || 30).to_i
    total_records = pos.count
    pos = pos.page(params[:page] || 1).per(params[:per] || 10) unless params[:without_pagination]
    data = if params[:small_or_variety] == 'small_light'
              pos.includes(vendoritem: [:seller_sku,:vendor, :vendorasin]).where(seller_skus: { small_light: true }).as_json({days_of_sale: days_of_sale, is_it_po_page: true})
           elsif params[:small_or_variety] == 'variety_pack'
              pos.includes(vendoritem: [:seller_sku,:vendor, :vendorasin]).where(seller_skus: { variety_pack: true }).as_json({days_of_sale: days_of_sale, is_it_po_page: true})
           else
              pos.includes(vendoritem: [:seller_sku,:vendor, :vendorasin]).as_json({days_of_sale: days_of_sale, is_it_po_page: true})
           end
    render json: {
      purchase_orders: data,
      company_addresses: @vendor.user.try(:company).try(:addresses),
      vendor_addresses: @vendor.addresses,
      vendor: @vendor.as_json({all_fields: true, include_po_code: true}),
      company: @vendor.user.company,
      total_records: total_records
    }
  end

  def edit_item
    purchase_order = Po.find_by(id: params[:id])
    if purchase_order.vendoritem.nil?
      render json: {
        success: false,
        message: "Item not found!"
      }
      return
    else
      vendor_item = purchase_order.vendoritem
      if vendor_item.update(vendor_item_params)
        response = {
          success: true,
          message: "Item Updated",
          purchase_order: purchase_order
        }
      else
        response = {
          success: false,
          message: vendoritem.errors.full_messages
        }
      end
      render json: response
    end
  end

  def multi_delete
    purchase_orders = Po.where(id: params[:purchase_order_ids])
    purchase_orders.destroy_all
    render json: {
      success: true
    }
  end

  def refresh
    purchase_orders = Po.where(id: params[:purchase_order_ids])
    vendorasin_ids = purchase_orders.map{|po| po.try(:vendoritem).try(:vendorasin).try(:id) }.reject(&:blank?)
    base_worker = BaseWorker.new
    begin
      base_worker.refresh_bbp_by_asin(vendorasin_ids)
      base_worker.refresh_fee_by_asin(vendorasin_ids)
      base_worker.refresh_asin_product_adv(vendorasin_ids)
      base_worker.refresh_estimated_sales(vendorasin_ids)
      purchase_orders.each do |po_item|
        next if po_item.vendoritem.nil? || po_item.vendoritem.seller_sku.nil?

        user = po_item.vendoritem.vendor.user
        sku = po_item.vendoritem.seller_sku

        GenerateTestShipmentPlanService.new(user, sku, po_item.order_bundles).generate_shipment_plan
      end
    rescue Exception => error
      message = if error.to_s.downcase.include?("valid marketplace")
                  "Please click on settings and authorize your marketplace to begin."
                elsif error.to_s.downcase.include?("throttled")
                  "Too many requests for this account, please try in 3-4 minutes!"
                else
                  error.to_s
                end
      render json: {success: false, message: message}
      return
    end
    render json: {success: true, purchase_orders: purchase_orders.reload}
  end

  def refresh_all
    ((render json: {success: false, message: "Missing Params!"}, status: 422);return) if params[:vendor_id].nil? || params['emails'].blank?
    vendor = Vendor.find_by(id: params[:vendor_id])
    vendor.update(last_refreshed_at: DateTime.now) if vendor.present?
    PoRefreshWorker.perform_async(vendor.id, params['emails'])
    render json: {success: true, last_refreshed_at: vendor.last_refreshed_at, message: "Refresh Service has started! It may take some time to complete."}
  end

  def check_purchase_order
    po_items = Po.where(id: params[:purchase_order_ids])
    if po_items.count == 0
      render json: {
        success: false, message: 'Selected items are invalid'
      }
      return
    end
    user = po_items.first.vendoritem.vendor.user
    unless user.mws_key_valid
      render json: {success: false, message: 'User does not have valid MWS keys!'}
      return
    end
    vendoritem_ids = po_items.pluck(:vendoritem_id)
    result = create_skus_from_vendor(vendoritem_ids)
    error_sku_create = nil
    errored_skus = result[:error_skus] || []

    if result[:error_message].present? and !(result[:error_message].include?("Please select the valid items"))
      error_sku_create = "Seller SKU is not created."
      error_sku_create += result[:error_message]
    end

    po_items = po_items.joins(:vendoritem).where("vendoritems.seller_sku_id is not null")
    if po_items.count == 0
      render json: {success: false, message: error_sku_create}
      return
    end
    vendor_id = po_items.first.vendoritem.vendor_id

    errored_shipment_items = []
    sku_ids = po_items.map{|item| item&.vendoritem&.seller_sku&.id}.reject(&:blank?)
    update_prepinstructions(sku_ids)

    po_items.each do |po_item|
      next if po_item.vendoritem.nil? || po_item.vendoritem.seller_sku.nil?

      user = po_item.vendoritem.vendor.user
      sku = po_item.vendoritem.seller_sku

      final_sku = GenerateTestShipmentPlanService.new(user, sku, po_item.order_bundles, errored_skus).generate_shipment_plan
      if final_sku.try(:sku_status) != "OK"
        errored_shipment_items << po_item
      end
    end
    render json: {success: true, vendor_id: vendor_id, po_items: po_items, message: error_sku_create}
  end

  def skip_gated
    params[:purchase_orders] = JSON.parse(params[:purchase_orders])
    purchase_order_ids = params[:purchase_orders].map{|po| po[:id]}
    po_items = Po.where(id: purchase_order_ids)
    if po_items.blank?
      render json: {status: 422, message: "There is no po items!"}
      return
    end
    vendor = Vendor.find_by(id: params[:vendor_id])
    po_code = params[:po_code] || vendor.file_as_po_name
    pending_po_index = vendor.pending_po_indices.find_by_po_code(params[:po_code]) || vendor.pending_po_indices.find_by_po_name(params[:po_code])
    pending_po_index = vendor.pending_po_indices.create(po_code: params[:po_code]) if pending_po_index.nil?
    pending_po_index.update(storage_status: "Storage Po") if params[:for_storage]
    pending_po_index.generate_customer_code(po_code)
    if pending_po_index.update(company_address_id: params[:ship_to_address_id], vendor_address_id: params[:ship_from_address_id], invoice_number: params[:invoice_number])
      pending_po_index.update(order_id: params[:order_id]) if params[:order_id]
      po_items.each do |po_item|
        hold_for_pictures = params[:purchase_orders].detect{|f| f[:id] == po_item.id }[:hold_for_pictures]
        pending_po = pending_po_index.pending_pos.find_or_create_by(vendoritem_id: po_item.vendoritem_id)
        vendorasin = po_item&.vendoritem.vendorasin
        commissiionfee = vendorasin&.current_commissiionfee(vendorasin.try(:buyboxprice)).to_f
        storage_fee = vendorasin&.month_wise_storage_fee.to_f
        small_light = pending_po&.vendoritem&.seller_sku.small_light
        variety_pack = pending_po&.vendoritem&.seller_sku.variety_pack
        pending_po.update(
          order_quantity: pending_po.order_quantity.to_i + po_item.order_quantity.to_i, buy_box_price: po_item.vendoritem.vendorasin.try(:buyboxprice).to_f,
          cost: po_item.vendoritem.cost, hold_for_pictures: hold_for_pictures,
          location_item_id: po_item.location_item_id, bundle_quantity: po_item.bundle_quantity,
          case_quantity: po_item.case_quantity, ship_fee: po_item.ship_fee,
          fbafee: po_item.vendoritem.vendorasin.fbafee , prep_fee: po_item.vendoritem.prep_fee.to_f.round(2),
          commissiionfee: commissiionfee, storage_fee: storage_fee, small_light: small_light, variety_pack: variety_pack
        )
        po_item.destroy
      end
      if vendor.file_as_po_name.present? && vendor.file_as_po_name == params[:po_code]
        index = vendor.file_as_po_name.to_s.split("_copy_").last.to_i + 1
        vendor.file_as_po_name = vendor.file_as_po_name.to_s.split("_copy_").first + "_copy_" + index.to_s
        vendor.save
      end
      vendor.feed.destroy if vendor.present? && vendor.feed.present?
      render json: {success: true, pending_po_index: pending_po_index}, status: 200
    else
      render json: {success: false, message: pending_po_index.errors.full_messages}, status: 422
    end
  end

  def stats_by_order_id
    filters_array = JSON.parse(params[:filters_hash]) || [] rescue {"filters" => []}
    filtered_records = PendingPo.joins(:pending_po_index, vendoritem: [vendor: :user]).where.not(pending_po_indices: {order_id: [nil, ""]}).order(created_at: :desc).group(['pending_po_indices.order_id']).select(("pending_po_indices.order_id, SUM(order_quantity * pending_pos.cost) as order_cost, SUM(received_quantity) as received_quantity, SUM(order_quantity) as order_quantity, SUM(quantity_on_invoice) as invoiced_quantity, SUM(quantity_on_invoice * pending_pos.cost) as invoiced_cost, SUM(order_quantity * pending_pos.cost) as order_cost, SUM(received_quantity * pending_pos.cost) as received_cost"))
    filters_array["filters"].each do |filter|
      filtered_records = filtered_records.where(users: {id: filter["value"]}) if filter["field"] == "user_id"
      filtered_records = filtered_records.where('pending_po_indices.order_id LIKE ?', "%#{filter["value"]}%") if filter["field"] == "keyword"
      filtered_records = filtered_records.where(pending_po_indices: {received_after_approval: filter["value"]}) if filter["field"] == "received_after_approval"
      filtered_records = filtered_records.where(pending_po_indices: {po_code: filter["value"]}) if filter["field"] == "po_code"
    end

    final_data = filtered_records.page(params[:page]).per(params[:per])
    final_data = final_data.map(&:attributes)
    parsed_data = GenerateFileOutputService.parse_po_information(final_data)

    render json: {
      records: parsed_data,
      total_records: filtered_records.length
    }
  end

  def stats_by_order_id_ppoi_based
    if params[:po_id].present?
      filtered_records = PendingPo.joins(pending_po_index: :vendor).where(pending_po_indices: {po_for_distro: true, id: params[:po_id]}).order("pending_po_indices.added_at_for_distro ASC").group(['pending_po_indices.id']).select(("COALESCE(pending_po_indices.po_code, pending_po_indices.po_name) as po_name, pending_po_indices.id as pending_po_index_id, SUM(order_quantity * pending_pos.cost) as order_cost, SUM(received_quantity) as received_quantity, SUM(order_quantity) as order_quantity, SUM(quantity_on_invoice) as invoiced_quantity, SUM(quantity_on_invoice * pending_pos.cost) as invoiced_cost, SUM(order_quantity * pending_pos.cost) as order_cost, SUM(received_quantity * pending_pos.cost) as received_cost"))
    else
      filtered_records = PendingPo.joins(pending_po_index: :vendor).where(pending_po_indices: {po_for_distro: true, distro_user_id: current_user.id}).order("pending_po_indices.added_at_for_distro ASC").group(['pending_po_indices.id']).select(("COALESCE(pending_po_indices.po_code, pending_po_indices.po_name) as po_name, pending_po_indices.id as pending_po_index_id, SUM(order_quantity * pending_pos.cost) as order_cost, SUM(received_quantity) as received_quantity, SUM(order_quantity) as order_quantity, SUM(quantity_on_invoice) as invoiced_quantity, SUM(quantity_on_invoice * pending_pos.cost) as invoiced_cost, SUM(order_quantity * pending_pos.cost) as order_cost, SUM(received_quantity * pending_pos.cost) as received_cost"))
    end
    filters_array = JSON.parse(params[:filters_hash]) || [] rescue {"filters" => []}

    filters_array["filters"].each do |filter|
      filtered_records = filtered_records.where('pending_po_indices.po_code LIKE ? or pending_po_indices.po_name LIKE ?', "%#{filter["value"]}%", "%#{filter["value"]}%") if filter["field"] == "keyword"
      filtered_records = filtered_records.where(pending_po_indices: {received_after_approval: filter["value"]}) if filter["field"] == "received_after_approval"
      filtered_records = filtered_records.where(pending_po_indices: {received_after_approval: true, charged: filter["value"]}) if filter["field"] == "re_approved_invoices"
      filtered_records = filtered_records.where(pending_po_indices: { vendors: { user_id: filter["value"]}}) if filter["field"] == "user"
      filtered_records = filtered_records.where(pending_po_indices: { invoice_status: filter["value"]}) if filter["field"] == "invoice_status"
    end

    final_data = filtered_records.page(params[:page]).per(params[:per])
    final_data = final_data.map(&:attributes)
    parsed_data = GenerateFileOutputService.parse_po_information_ppoi_base(final_data)
    render json: { records: parsed_data, total_records: filtered_records.length }, status: 200
  end

  def credit_amount_summary
    users_id = Vendor.joins(:pending_po_indices).where(:pending_po_indices => {distro_user_id: current_user.id}).select('vendors.user_id').group(:user_id).where.not(:pending_po_indices => {distro_user_id: nil}).count.keys
    users = User.where(id: users_id).select(:credit_amount,:first_name,:last_name)
    users = users.map{ |user|
      {
        full_name: user.full_name,
        credit_amount: user.credit_amount }
      }
      render json: { status: 200, credit_summary: users, success: true }
  end

  def distribution_details
    ((render json: {success: false, message: 'Missing required parameter!' }, status: 422); return) if params[:pending_po_index_id].blank?
    pending_po_index = PendingPoIndex.find_by(id: params[:pending_po_index_id])
    company = pending_po_index.vendor.user.company
    render json: { distribution: { distribution_name: company&.distribution_name, distribution_logo: company&.distribution_logo, company_address: company.addresses.where(default_address: true)&.last, distribution_address: current_user.company.addresses.where(default_address: true)&.last } }, status: 200
  end

  def cost_by_order_id
    ((render json: {success: false, message: 'Missing required parameter Order Id!'}, status: 422); return) if params[:order_id].blank?
    vendorasins = Vendorasin.where(id: PendingPoIndex.where(order_id: params[:order_id]).joins(:vendorasins).pluck("vendorasins.id") )
    render json: { asins: vendorasins.as_json(order_id: params[:order_id]) }, status: 200
  end

  def detail_by_vendorasin_of_order_id
    ((render json: {success: false, message: 'Missing required parameter Order Id!'}, status: 422); return) if params[:order_id].blank?
    filtered_records = PendingPo.joins(:pending_po_index, vendoritem: [:vendorasin, vendor: :user]).where(pending_po_indices: {order_id: params[:order_id]}).order(created_at: :desc).group(['vendorasins.id']).select(("vendorasins.id, vendorasins.upc, vendorasins.asin, vendorasins.name, SUM(pending_pos.order_quantity) as order_quantity"))
    final_data = filtered_records.map(&:attributes)
    parsed_data = GenerateFileOutputService.vendors_by_vendorasin(final_data, params[:order_id])
    render json: { vendorasins: parsed_data }, status: 200
  end

  def stats_by_invoice_number
    filters_array = JSON.parse(params[:filters_hash]) || [] rescue {'filters' => []}
    filtered_records = PendingPo.where.not(invoice_number: nil).joins(:pending_po_index, vendoritem: [vendor: :user]).order(created_at: :desc).group(['pending_pos.invoice_number, users.id']).select(("COUNT(pending_pos.id) as po_count, pending_po_indices.po_code as po_code, pending_pos.invoice_number, users.id as user_id, SUM(order_quantity) as ordered_quantity, SUM(order_quantity * pending_pos.cost) as order_cost, SUM(received_quantity) as received_quantity, CONCAT(users.first_name, ' ', users.last_name) as name, SUM(quantity_on_invoice) as invoiced_quantity, SUM(quantity_on_invoice * pending_pos.cost) as invoiced_cost"))
    filters_array["filters"].each do |filter|
      filtered_records = filtered_records.where(users: {id: filter["value"]}) if filter["field"] == "user_id"
      filtered_records = filtered_records.where('pending_pos.invoice_number LIKE ?', "%#{filter["value"]}%") if filter["field"] == "keyword"
    end
    final_data = Kaminari.paginate_array(filtered_records.map(&:attributes)).page(params[:page]).per(params[:per])
    final_data.each do |data_set|
      pos = PendingPo.includes(vendoritem: [vendor: :user]).where(users: {id: data_set["user_id"]}, invoice_number: data_set["invoice_number"]).includes(work_orders: [inbound_shipment_item: [shipment_invoice_items: :shipment_invoice]])
      data_set["charged_quantity"] = pos.where.not(shipment_invoices: {paid_date: nil}).sum('outbound_shipments.in_shipment_quantity * shipment_invoice_items.quantity_in_case')
      data_set["charged_cost"] = pos.where.not(shipment_invoices: {paid_date: nil}).sum('outbound_shipments.in_shipment_quantity * shipment_invoice_items.cost * shipment_invoice_items.quantity_in_case')
      data_set["invoiced_quantity"] = data_set["invoiced_quantity"].to_f
      data_set["invoiced_cost"] = data_set["invoiced_cost"].to_f
      data_set["warehouse_received_quantity_in_units"] = pos.sum(&:warehouse_received_quantity_in_units)
      data_set["warehouse_received_cost_in_units"] = pos.sum(&:warehouse_received_cost_in_units)
      data_set["warehouse_pending_quantity_in_units"] = pos.sum(&:warehouse_pending_quantity_in_units)
      data_set["warehouse_pending_cost_in_units"] = pos.sum(&:warehouse_pending_cost_in_units)
      data_set["shipped_to_amz_in_units"] = pos.sum(&:shipped_to_amz_in_units)
      data_set["shipped_to_amz_cost_in_units"] = pos.sum(&:shipped_to_amz_cost_in_units)
      data_set["amz_received_quantity_in_units"] = pos.sum(&:amz_received_quantity_in_units)
      data_set["amz_received_cost_in_units"] = pos.sum(&:amz_received_cost_in_units)
    end
    render json: {
      records: final_data,
      total_records: filtered_records.size
    }
  end

  def add_items_to_work_order
    pending_po_index = PendingPoIndex.find_by_id(params[:id])
    ((render json: {success: false, message: "Invalid Po Id!"}, status: 422);return) if pending_po_index.nil?
    user = pending_po_index&.vendor.user
    ((render json: {success: false, message: "Please check the Amazon Key on your profile."}, status: 422);return) unless user.mws_key_valid

    pending_pos = pending_po_index.pending_pos
    pending_pos.each do |pending_po|
      total_quantity = pending_po.available_quantity
      next if total_quantity.zero?

      po_name = pending_po.pending_po_index.po_code || pending_po.pending_po_index.po_name
      vendoritem = pending_po.vendoritem
      seller_sku = pending_po.vendoritem&.seller_sku
      ppo_bundle_quantity = pending_po.bundle_quantity
      total_quantity *= ppo_bundle_quantity

      unless seller_sku.nil?
        if seller_sku.needed_refresh_prep
          update_prepinstructions(seller_sku.id)
          seller_sku.reload
        end

        if seller_sku.fnsku.blank? || !seller_sku.is_valid_fnsku
          update_shipplaninformation(seller_sku.id)
          seller_sku.reload
        end
      end

      location_items = current_user.location_items.joins(:storeditem).where(user_id: current_user.id, vendoritems: {vendorsku: pending_po&.vendoritem&.vendorsku}).where("sellable_quantity > ?", 0).order("location_items.sellable_quantity DESC") unless pending_po.vendorsku.blank?
      location_items = current_user.location_items.joins(:storeditem).where(user_id: current_user.id, vendoritems: { asin: pending_po&.vendoritem&.asin}).where("sellable_quantity > ?", 0).order("location_items.sellable_quantity DESC") if location_items.blank?
      next if location_items.blank?

      location_items.each do |location_item|
        break if total_quantity <= 0

        quantity = total_quantity  <= location_item.sellable_quantity ? total_quantity : location_item.sellable_quantity.to_i - (location_item.sellable_quantity.to_i % ppo_bundle_quantity)
        location_item.update_sellable_quantity(quantity)
        pending_po.work_orders.create({working_quantity: quantity/ppo_bundle_quantity, vendoritem_id: vendoritem&.id, receiver_id: location_item.warehouse_id, loose_box: true, po_name: po_name, by_new_flow: true, cost: (quantity * vendoritem.cost), on_create_box_status: "Loose", ppo_bundle_quantity: ppo_bundle_quantity, location_item_id: location_item&.id}) if quantity/ppo_bundle_quantity > 0
        pending_po.update(received_quantity: pending_po.received_quantity + quantity)
        total_quantity = total_quantity - quantity
      end
    end
    pending_po_index.update(fulfilled_to_work_order: true)
    render json: {success: true, message: 'Added to Work Orders successfully! '}
  end

  def carry_distro_cost_from_storage(pending_po_indices)
    pending_po_indices.each do |pending_po_index|
      pending_po_index.pending_pos.each do |pending_po|
        next if pending_po.vendorsku.blank? and pending_po.vendorasin.blank?
        location_items = LocationItem.joins(:pending_po).where(pending_pos: { vendorsku: pending_po.vendorsku}, user_id: current_user.id) unless pending_po.vendorsku.blank?
        location_items = LocationItem.joins(pending_po: :vendorasin).where(pending_pos: {vendorasins: {asin: pending_po&.vendorasin&.asin} }, user_id: current_user.id) if location_items.blank?

        location_items.each do |location_item|
          if pending_po&.vendorasin&.asin == location_item&.pending_po&.vendorasin&.asin
            pending_po.update(distro_cost: location_item.distro_cost)
          end
        end
      end
    end
  end

  def this_pos_distro_user(pending_po_indices)
    current_distro_user = true
    distro_pos = PendingPoIndex.where.not(distro_user_id: nil)
    return true if distro_pos.blank?
    distro_pos.each do |distro_po|
      pending_po_indices.each do |pending_po_index|
        if pending_po_index.vendor.user_id == distro_po.vendor.user_id
          unless current_user.id == distro_po.distro_user_id
            current_distro_user = false
          end
        end
      end
    end
    current_distro_user
  end

  def email_charge_link
    ((render json: {success: false, message: 'Missing Parameters!'}, status: 422);return) if params[:po_id].blank? || params[:user_id].blank?
    user = User.find_by(id: params[:user_id])
    pending_po_index = PendingPoIndex.find_by(id: params[:po_id])
    UserMailer.distro_charge_link(user, pending_po_index).deliver_now
    ((render json: {success: true, message: "An email has been successfully sent to " + user.full_name}, status: 200);return)
  end

  def attach_pos_with_order_id
    ((render json: {success: false, message: 'Missing Parameters!'}, status: 422);return) if [params[:po_names]].any?(&:blank?)
    pending_po_indices = (PendingPoIndex.where(po_code: params[:po_names], storage_status: nil, distro_user_id: [nil, current_user.id]).or(PendingPoIndex.where(po_name: params[:po_names], storage_status: nil, distro_user_id: [nil, current_user.id])))
    ((render json: {success: false, message: 'PO Not Found!'}, status: 404);return) if pending_po_indices.blank?
    # pending_po_indices.each do |ppoi|
    #   next if ppoi.order_id == params[:order_id]
    #   ppoi.vendorasins.map { |vendorasin| vendorasin.asin_with_costs.where(order_id: params[:order_id]).destroy_all }
    # end
    # OrderInvoice.where(order_id: params[:order_id]).first_or_create

    ((render json: {success: false, message: "Not this PO's distro user!"}, status: 422);return) unless this_pos_distro_user(pending_po_indices)
    already_attached_pos = []
    pending_po_indices.each do |pending_po_index|
      if pending_po_index.po_for_distro.present? and pending_po_index.distro_user_id.present?
        already_attached_pos.push(pending_po_index.po_code || pending_po_index.po_name)
      else
        pending_po_index.update(po_for_distro: true, distro_user_id: current_user.id, added_at_for_distro:  DateTime.now)
      end
    end
    carry_distro_cost_from_storage(pending_po_indices)
    if already_attached_pos.count > 0
      ((render json: {success: true, message: "PO's distro cost updated successfully! POs already attached are " + already_attached_pos.to_s}, status: 200);return)
    else
      render json: {success: true, message: "Attached successfully!"}, status: 200
    end
  end

  def re_approve_invoices_count
    render json: {success: true, re_approved_invoice_count: PendingPoIndex.where(received_after_approval: true, charged: true, po_for_distro: true, distro_user_id: current_user.id).count}, status: 200
  end

  private

  def vendor_item_params
    params[:vendor_item] = JSON.parse(params[:vendor_item])
    params.require(:vendor_item).permit(:cost, :packcount)
  end

  def purchase_order_params
    params[:purchase_order] = JSON.parse(params[:purchase_order])
    params.require(:purchase_order).permit(:bundle_quantity, :order_quantity, :ship_fee, :list_price)
  end

  def refresh_pos(vendorasin_ids)
    base_worker = BaseWorker.new
    begin
      base_worker.refresh_bbp_by_asin(vendorasin_ids)
      base_worker.refresh_fee_by_asin(vendorasin_ids)
      base_worker.refresh_asin_product_adv(vendorasin_ids)
      base_worker.refresh_estimated_sales(vendorasin_ids)
    rescue Exception => error
      puts"Refresh pos which have no bbp: #{error}"
    end
  end
end
