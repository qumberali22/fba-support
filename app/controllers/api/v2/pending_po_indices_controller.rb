class Api::V2::PendingPoIndicesController < ActionController::API
  include ::UsersHelper
  include ::Api::V2::PendingPoIndicesHelper
  before_action :authenticate_user!
  before_action :set_pending_po_index, only: [:add_invoice_url, :payment_history]
  impersonates :user

  def index
    pending_po_indices = set_pending_po_indices
    total_records = pending_po_indices.count
    methods_to_call = %i[order_qty order_e_cost confirmed_qty confiremd_e_cost received_quantity total_shipped_pack
                         sku_count missing_quantity invoice_numbers total_warehouse_received_quantity
                         total_warehouse_received_quantity_in_units total_warehouse_pending_quantity_in_units
                         total_amz_received_quantity_in_units total_reimbursed total_on_invoice
                         total_shipped_pack_to_amz_in_units total_shipped_pack_to_amz first_received_48_hours_ago]
    unless params[:filters_hash][:sortOptions].blank?
      pending_po_indices = (pending_po_indices.sort_by { |pending_po_indice|
        pending_po_indice.send(params[:filters_hash][:sortOptions][:column_to_sort].to_sym).nil? ? 0 : pending_po_indice.send(params[:filters_hash][:sortOptions][:column_to_sort].to_sym).to_i
      })
      pending_po_indices.reverse! if params[:filters_hash][:sortOptions][:order] == 'desc'
      methods_to_call.delete(params[:filters_hash][:sortOptions][:column_to_sort]) if params[:filters_hash][:sortOptions][:column_to_sort]
    end
    pending_po_indices = Kaminari.paginate_array(pending_po_indices).page(params[:page_num] || 1).per(params[:per_page] || 10) unless params[:without_pagination]
    render json: {
      total_records: total_records,
      pending_po_indices: pending_po_indices.as_json(
        methods: methods_to_call,
        include: [{ pending_pos: { include: %i[vendoritem inbound_shipment_items inbound_shipplan_items] } },
                  { vendor: { include: [:warehouse_vendor, { user: { methods: :full_name } }] } }],
        user: current_user
      )
    }
  end

  def pending
    pending_po_indices = set_pending_po_indices

    total_records = pending_po_indices.count
    pending_po_indices = Kaminari.paginate_array(pending_po_indices).page(params[:page_num] || 1).per(params[:per_page] || 10)
    records = pending_records(pending_po_indices)

    render json: {
      total_records: total_records,
      pending_po_indices: records
    }
  end

  def show
    params[:filters_hash] = JSON.parse(params[:filters_hash]) rescue params[:filters_hash]
    query = FiltersService.generate_query(params[:filters_hash], "pending_pos")
    ppo_index = PendingPoIndex.find_by(id: params[:id])
    ((render json: {success: false, message: "We are unable to find this Purchase Order."}, status: 422);return) unless ppo_index
    ppos = ppo_index.pending_pos.joins(:pending_po_index, vendoritem: [:seller_sku, :vendorasin]).where(query)
    total_records = ppos.count
    ppos = ppos.page(params[:page_num] || 1).per(params[:per_page] || 10)
    render json: {success: true, pending_po_index: ppo_index, pending_pos: ppos.as_json({ all_info: true }), total_records: total_records}
  end

  def get_ppoi
    ppo_index = PendingPoIndex.find_by(id: params[:id])
    address = ppo_index.vendor_address
    pending_pos = ppo_index.pending_pos.joins(vendoritem: :seller_sku)
    ((render json: {success: false, message: "Invalid Pending Po Index."}, status: 404);return) unless ppo_index
    ((render json: {status: false, message: 'Vendor address not provided!'}, status: 404 );return) if address.blank?

    ((render json: {success: false, message: "The Pending Pos under this Pending Po Index are being used in receive grid."}, status: 422);return) if pending_pos.joins(:work_orders).present?
    ((render json: {success: false, message: "Buy Quantity(Singles) must be divisible by Bundle Quantity!"}, status: 422);return) if pending_pos.map(&:bundles).sum > 0
    ((render json: {success: false, message: "Case Quantity must be divisible by Bundle Quantity!"}, status: 422);return) if pending_pos.map(&:packs).sum > 0
    render json: {success: true, pending_po_index: ppo_index, pending_pos: pending_pos.as_json({ all_info: true })}, status: 200
  end

  def vendors
    vendors = if current_user.admin? || current_user.owner_worker?
                Vendor.joins(:pending_po_indices).distinct.select("vendors.id, vendors.name, vendors.user_id")
              elsif current_user.is_affiliate_manager? || current_user.warehouse_worker?
                current_user.vendors_for_workers.distinct.select("vendors.id, vendors.name, vendors.user_id")
              else
                current_user.vendors.joins(:pending_po_indices).distinct.select("vendors.id, vendors.name, vendors.user_id")
              end

    render json: { vendors: vendors.as_json({all_fields: false}), total_records: vendors.count }, status: 200
  end

  def send_email
    pending_po_index = PendingPoIndex.find_by(id: params[:id])
    user = pending_po_index.vendor.user
    file_name = "#{pending_po_index.vendor.name}-#{pending_po_index.po_index}"
    csv_is = CSV.generate do |csv|
      csv << ["Product Name", "Vendor SKU", "UPC", "Total Case Buy", "Total Unit Buy", "Unit Cost", "Subtotal", "Profit", "BuyBox Price", "Fba Fee", "Prep Fee", "Commission Fee", "Storage Fee"]
      pending_po_index.pending_pos.each do |pending_po|
        csv << [pending_po.vendoritem.title, pending_po.vendoritem.vendorsku, pending_po.vendoritem.upc,  pending_po.order_quantity / [pending_po.case_quantity.to_i, 1].max, pending_po.order_quantity, pending_po.cost, (pending_po.order_quantity * pending_po.cost), pending_po.bundle_profit, pending_po.vendoritem.vendorasin.try(:buyboxprice).to_f, pending_po.vendoritem.vendorasin.try(:fbafee).to_f, pending_po.vendoritem.prep_fee, pending_po.vendoritem.vendorasin.try(:commissiionfee).to_f, pending_po.vendoritem.current_storage_fee]
      end
    end

    Dir.mkdir("public/po_received") unless File.exists?("public/po_received")
    base64_file = params[:file].tempfile.open.read
    File.open(Rails.root.join('public', 'po_received', "#{file_name}.pdf"), 'wb') do |file|
      file.write(base64_file)
    end
    UserMailer.order_received_notification(user, csv_is, file_name).deliver_now
    render json: {success: true, message: "Email notification sent successfully."}
  end

  def check_labels_status
    @pending_po_index = PendingPoIndex.find_by_id(params[:id])
    ((render json: {success: false, message: "Pending Po Index is not valid."}, status: 404);return) if @pending_po_index.nil?
    render json: {success: true, message: "Labels are in progress!", pending_po_index: {labels_status: @pending_po_index.labels_status, labels_error_message: @pending_po_index.labels_error_message }}, status: 200
  end

  def generate_labels_for_shipments
    @pending_po_index = PendingPoIndex.find_by_id(params[:id])
    ((render json: {success: false, message: "Pending Po Index is not valid."}, status: 404);return) if @pending_po_index.nil?
    ((render json: {success: false, message: "Missing Paramters!"}, status: 404);return) if params[:to_emails].blank?
    begin
      process_labels()
    rescue => e
      @pending_po_index.update(labels_status: "Error", labels_error_message: e.message)
    end
    render json: {success: true, message: "Labels are in progress!"}, status: 200
  end

  def process_labels
    user = @pending_po_index.vendor.user
    po_name = @pending_po_index.po_code || @pending_po_index.po_name
    @pending_po_index.update(labels_status: "In Progress")
    po_folder_path = Rails.root.join('public', 'pdfs', po_name)
    FileUtils.mkdir_p(po_folder_path)
    GenerateFbaLabels.perform_async(@pending_po_index.id, po_folder_path, user.id, params[:to_emails], params[:cc_emails])
  end

  def update
    @pending_po_index = PendingPoIndex.find_by(id: params[:id])
    ((render json: {success: false, message: "Pending Po Index status #{pending_po_indices_params[:pending_status]} not valid."}, status: 422);return) if (pending_po_indices_params[:pending_status] && !(PendingPoIndex::pending_statuses.keys.include?(pending_po_indices_params[:pending_status])))

    if (pending_po_indices_params[:company_address_id].present?) && params[:change_warehouse]
      ((render json: {success: false, message: "You can't change warehouse as some items already received at current warehouse."}, status: 422);return) if @pending_po_index.pending_pos.sum(:received_quantity) > 0
    end
    approved_once = @pending_po_index.invoice_approved_at.blank?
    @pending_po_index.update(pending_po_indices_params)
    if @pending_po_index.save
      user = @pending_po_index.vendor.user
      ppoi_data = nil
      if pending_po_indices_params[:invoice_approved_at].present?
        @pending_po_index.update(received_after_approval: false)
        filtered_records = PendingPo.joins(:pending_po_index, vendoritem: [vendor: :user])
        filtered_records_by_ppoi = filtered_records.where(pending_po_indices: {id: @pending_po_index.id}).order(created_at: :desc).group(['pending_po_indices.id']).select(("COALESCE(pending_po_indices.po_code, pending_po_indices.po_name) as po_name, pending_po_indices.id as pending_po_index_id, SUM(order_quantity * pending_pos.cost) as order_cost, SUM(received_quantity) as received_quantity, SUM(order_quantity) as order_quantity, SUM(quantity_on_invoice) as invoiced_quantity, SUM(quantity_on_invoice * pending_pos.cost) as invoiced_cost, SUM(order_quantity * pending_pos.cost) as order_cost, SUM(received_quantity * pending_pos.cost) as received_cost"))
        ppoi_data = filtered_records_by_ppoi.map(&:attributes).first
        ppoi_data = GenerateFileOutputService.ppoi_detail_data(@pending_po_index, ppoi_data)
        credit_before = user.credit_amount.to_f
        if approved_once
          credit = @pending_po_index.charged_amount.to_f - params[:new_received_amount].to_f
          user.update_attributes(credit_amount: user.credit_amount.to_f + credit)
          user.reload
          @pending_po_index.distro_histories.create(action_time: DateTime.now, action_type: "approve", credit: user.credit_amount, credit_used: credit ,amount: params[:new_received_amount].to_f, credit_before: credit_before)
        else
          credit = user.credit_amount.to_f - params[:new_received_amount].to_f
          user.update_attributes(credit_amount: credit)
          user.reload
          @pending_po_index.distro_histories.create(action_time: DateTime.now, action_type: "approve", credit: user.credit_amount, credit_used: (params[:new_received_amount].to_f) * (-1), amount: params[:new_received_amount].to_f, credit_before: credit_before)
        end
      end

      response = {
        success: true,
        pending_po_index: @pending_po_index.as_json(methods: [:order_qty, :order_e_cost, :confirmed_qty, :confiremd_e_cost, :received_quantity, :total_shipped_pack, :sku_count, :missing_quantity],
        include: [{pending_pos: {include: :vendoritem}}, {vendor: {include: [:warehouse_vendor, user: {methods: :full_name}]}}]),
        ppoi_data: ppoi_data
      }
    else
      response = {
        success: false,
        message: @pending_po_index.errors.full_messages
      }
    end
    render json: response
  end

  def destroy
    @pending_po_index = PendingPoIndex.find_by(id: params[:id])
    ((render json: {success: false, message: "Invalid Po Id!"}, status: 422);return) if @pending_po_index.nil?
    ((render json: {success: false, message: "You cannot delete this Pending Po Index because it's already charged!"}, status: 422);return) if @pending_po_index.charged
    if @pending_po_index.pending_pos.where.not(received_quantity: 0).present?
      render json: {
        success: false,
        pending_po_index: @pending_po_index,
        message: "You cannot delete this PendingPO because some quantity is already received!",
      }
    else
      @pending_po_index.destroy
      render json: {
        success: true,
        pending_po_index: @pending_po_index
      }
    end
  end

  def upload_invoice_file
    @pending_po_index = PendingPoIndex.find_by(id: params[:id])
    @pending_po_index.cpo_invoice_urls << params[:file_link]
    if @pending_po_index.save
      response = {
        success: true,
        pending_po_index: @pending_po_index.as_json(methods: [:order_qty, :order_e_cost, :confirmed_qty, :confiremd_e_cost, :received_quantity, :total_shipped_pack, :sku_count, :missing_quantity],
                          include: [{pending_pos: {include: :vendoritem}}, {vendor: {include: [:warehouse_vendor, user: {methods: :full_name}]}}])
      }
    else
      response = {
        success: false,
        message: @pending_po_index.errors.full_messages
      }
    end
    render json: response
  end

  def remove_cpo_invoice
    @pending_po_index = PendingPoIndex.find_by(id: params[:id])
    @pending_po_index.cpo_invoice_urls.delete(params[:file_link])
    if @pending_po_index.save
      s3_object = S3_CLIENT.delete_object({ bucket: ENV["AWS_BUCKET_FOR_FILE_UPLOAD"], key: "vendor_invoices/" + params[:file_link].split("/").last})
      response = {
        success: true,
        pending_po_index: @pending_po_index.as_json(methods: [:order_qty, :order_e_cost, :confirmed_qty, :confiremd_e_cost, :received_quantity, :total_shipped_pack, :sku_count, :missing_quantity],
                          include: [{pending_pos: {include: :vendoritem}}, {vendor: {include: [:warehouse_vendor, user: {methods: :full_name}]}}])
      }
    else
      response = {
        success: false,
        message: @pending_po_index.errors.full_messages
      }
    end
    render json: response
  end

  def stats
    ppo_index = PendingPoIndex.find_by(id: params[:id])
    ((render json: {success: false, message: "We are unable to find this Purchase Order."}, status: 404);return) unless ppo_index
    pending_pos_ids = params[:pending_pos_ids].present? ? params[:pending_pos_ids] : ppo_index.pending_pos.joins(vendoritem: :seller_sku).pluck(:id)
    stats = PendingPo.stats(pending_pos_ids)
    render json: {stats: stats}
  end

  def remove_ppoi_from_order_id
    ppoi = PendingPoIndex.find_by_id(params[:id])
    ((render json: {success: false, message: "Invalid pending po index id."}, status: 404);return) unless ppoi
    ppoi.update(po_for_distro: false, distro_user_id: nil)
    render json: {success: true, message: "Removed Successfully!"}
  end

  def upload_invoice
    ((render json: {success: false, message: "Invalid order id."}, status: 404);return) if params[:order_id].blank?
    order_invoice = OrderInvoice.where(order_id: params[:order_id]).first_or_create
    order_invoice.update(file_url: params[:file_url])
    render json: {success: true, message: "File Uploaded Successfully!", order_invoice: order_invoice}
  end

  def send_invoice_confirmation_email
    pending_po_index = PendingPoIndex.find_by(id: params[:id])
    user = pending_po_index.vendor.user
    file_name = "#{pending_po_index.vendor.name}-#{pending_po_index.po_index}"

    Dir.mkdir("public/po_received") unless File.exists?("public/po_received")
    base64_file = params[:file].tempfile.open.read
    File.open(Rails.root.join('public', 'po_received', "#{file_name}.pdf"), 'wb') do |file|
      file.write(base64_file)
    end
    UserMailer.sales_confirmation(user, pending_po_index, file_name).deliver_now
    pending_po_index.update(sales_confirmation_sent_at: DateTime.now)
    render json: {success: true, message: "Email sent successfully!", pending_po_index: pending_po_index}
  end

  def download_recon_file
    pending_po_indices = PendingPoIndex.where(id: params[:ids])
    file_url = GenerateFileOutputService.generate_pos_xlsx(pending_po_indices)
    render json: {
      file_url: file_url
    }
  end

  def download_recon_total_stat_file
    pending_po_indices = PendingPoIndex.where(id: params[:ids])
    file_url = GenerateReconGrandTotalService.generate_pending_po_indices_xlsx(pending_po_indices)
    render json: {
      file_url: file_url
    }
  end

  def export_for_expiry_dates
    pending_po_index = PendingPoIndex.find_by(id: params[:id])
    shipment_ids = pending_po_index.pending_pos.map{|po| po.work_orders.map{|wo| wo.inbound_shipment_item&.inbound_shipment&.id}}.flatten.reject(&:blank?).uniq
    inbound_shipments = InboundShipment.where(id: shipment_ids)
    file_path = GenerateFileOutputService.generate_shipments_export(inbound_shipments)
    render json: {
      file_path: file_path
    }
  end

  def combined_data_of_pos
    if params[:user_id]
      user = User.find_by_id(params[:user_id])
      render json: { po_stat: user.po_stat }
      return
    end
    if current_user.admin?
      response = { po_stat: all_users_po_stats }
    else
      response =  { po_stat: current_user.po_stat }
    end
    render json: response
  end

  def receiving_users
    users = User.joins(vendors: :pending_po_indices).where(pending_po_indices: {company_address_id: current_user.company.addresses.ids}).distinct
    render json: {success: true, users: users_hash(users)}
  end

  def companies
    address_ids = current_user.company.addresses.ids
    companies = PendingPoIndex.incomplete(address_ids).where(marked_as_hide: false).joins(vendor: [user: :company]).select("companies.id as id, companies.name AS name").map{|c| {id: c["id"], name: c["name"]}}
    render json: {
      status: 200,
      companies: companies.uniq,
    }
  end

  def incomplete
    address_ids = current_user.company.addresses.ids
    addresses = Address.where(id: address_ids)

    pending_po_indices = PendingPoIndex.joins(vendor: [user: :company]).includes(:pending_pos).incomplete(address_ids).where(marked_as_hide: false)
    params[:filters_hash] = JSON.parse(params[:filters_hash])
    filters = params[:filters_hash][:filters] || []

    filters.each do |filter|
      pending_po_indices = pending_po_indices.incomplete(filter[:value]) if filter[:field] == "address" && filter[:value]
      pending_po_indices = pending_po_indices.by_keyword(filter[:value]) if filter[:field] == "keyword" && filter[:value]
      pending_po_indices = pending_po_indices.where(vendors: {users: { id: filter[:value] }}) if filter[:field] == "user_id" && filter[:value]
      pending_po_indices = pending_po_indices.where(storage_status: filter[:value]) if filter[:field] == 'storage_status'
      pending_po_indices = pending_po_indices.where(vendors: {users: {companies: { id: filter[:value] }}}) if filter[:field] == "company_id" && filter[:value]
    end
    pending_po_indices = pending_po_indices.order(:expected_delivery_at).sort_by { |p| p.expected_delivery_at.nil?  ? 1 : 0 }

    render json: {
      status: 200,
      addresses: addresses,
      total: pending_po_indices.count,
      pending_po_indices: Kaminari.paginate_array(pending_po_indices).page(params[:page] || 1).per(params[:per_page] || 10)
    }
  end

  def invoice_numbers
    user = current_user.warehouse_worker? ? current_user.warehouse_manager : current_user

    if user.is_owner?
      pending_pos = PendingPo.where.not(invoice_number: [nil, ""]).distinct
    else
      pending_pos = user.pending_pos.where.not(invoice_number: [nil, ""]).distinct
    end

    params[:filters_hash] = JSON.parse(params[:filters_hash]) rescue params[:filters_hash]
    filters = params[:filters_hash][:filters] || []

    filters.each do |filter|
      pending_pos = pending_pos.where("pending_pos.invoice_number Like ?", "%#{filter[:value]}%") if filter[:field] == "invoice_number" && filter[:value]
    end

    grouped_data = pending_pos.group(:invoice_number)
    total_records = grouped_data.count.count
    grouped_data = Kaminari.paginate_array(grouped_data).page(params[:page] || 1).per(params[:per_page] || 10)
    invoice_numbers = grouped_data.pluck(:invoice_number)
    pending_pos_records = data_by_invoice_numbers(invoice_numbers)

    render json: {
      success: true,
      total_records: total_records,
      pending_pos_records: pending_pos_records}
  end

  def expected_delivery_at
    pending_po_index = PendingPoIndex.find_by_id(params[:id])
    ((render json: {success: false, message: "Invalid pending po index id."}, status: 404);return) unless pending_po_index
    pending_po_index.update(expected_delivery_at: params[:expected_delivery_date].to_datetime)
    render json: {success: true, message: "Updated Successfully!"}
  end

  def pending_pos
    pending_po_index = PendingPoIndex.find_by(id: params[:id])
    ((render json: {success: false, message: "Invalid Po Id!"}, status: 422);return) if pending_po_index.nil?
    pending_pos = pending_po_index.pending_pos
    pending_pos = pending_pos.where(id: params[:pending_po_id]) if params[:pending_po_id]

    render json: {status: true, pending_po_index: pending_po_index, pending_pos: pending_pos.as_json(all_info: true, pending_po_index__not_required: true, methods: [:available_quantity, :quantity_present_in_location_items, :remaining_qunatity])}
  end

  def mark_as_hide
    pending_po_index = PendingPoIndex.find_by_id(params[:id])
    ((render json: {success: false, message: "Invalid pending po index id."}, status: 404);return) unless pending_po_index
    pending_po_index.update(marked_as_hide: true)
    render json: {status: 200, message: "Hide Successfully!"}
  end

  def marked_as_arrived
    pending_po_index = PendingPoIndex.find_by_id(params[:pending_po_index_id])
    pending_po_index_user = pending_po_index&.vendor&.user
    pending_po_index.update(received_at: DateTime.current) unless pending_po_index.nil?
    @arrived_pending_po_index = PendingPoIndexArrived.create(tracking_number: params[:tracking_number], user_id: params[:user_id], pending_po_index_id: pending_po_index&.id, received_at: DateTime.current)
    if @arrived_pending_po_index.save!
      dashboard = Dashboard.where(dashboard_date: Date.current, user_id: pending_po_index_user.id).first_or_create! if pending_po_index_user.present?
      arrrived_units = pending_po_index.checked_in_units
      dashboard.update(arriving_shipment: dashboard.arriving_shipment + 1, arriving_unit: dashboard.arriving_unit + arrrived_units) 
      if pending_po_index_user.affiliate_manager_id.present?
        if pending_po_index_user.id != pending_po_index_user.affiliate_manager_id
          update_dashboard_for_arrving_units_and_shipment(arrrived_units, pending_po_index_user.affiliate_manager_id)
        end
      end
       if current_user.is_owner_warehouse
        if pending_po_index.company_address_id == current_user.is_owner_warehouse.id
          update_dashboard_for_arrving_units_and_shipment(arrrived_units, current_user.id)
        end
      end
    render json: { status: 200, message: "Add to Arrived" }
    else
      render json: {status: false, message: 'Not added to Arrived'}, status: 422
      return
    end
  end

  def update_dashboard_for_arrving_units_and_shipment(arrrived_units, user_id_for_dashboard)
    dashboard = Dashboard.where(dashboard_date: Date.current, user_id: user_id_for_dashboard).first_or_create!
    dashboard.update(arriving_shipment: dashboard.arriving_shipment + 1, arriving_unit: dashboard.arriving_unit + arrrived_units)    
  end

  def pos
    pending_po_indices = set_pending_po_indices.where(po_for_distro: true)
    total_records = pending_po_indices.count
    pending_po_indices = pending_po_indices.page(params[:page_num] || 1).per(params[:per_page] || 10) unless params[:without_pagination].to_s.downcase == "true"

    pending_po_indices = pending_po_indices.map do |ppoi|
      distro_history = ppoi.distro_histories.where(action_type: "charge").last
      { id: ppoi.id,
        username: ppoi.vendor.user.full_name,
        user_id: ppoi.vendor.user.id,
        email: ppoi.vendor.user.email,
        order_id: ppoi.order_id,
        po_code: ppoi.po_code || ppoi.po_name,
        total_charged: {
          amount: ppoi.charged_amount.to_f,
          by_card: {
            amount: ppoi.charged_by_card.to_f,
            note: distro_history&.note,
            source: distro_history&.source
          },
          credit_used:  ppoi.credit_used.to_f
        },
        warehouse_received_cost_in_units: ppoi.pending_pos.sum(&:warehouse_received_cost_in_units).to_f,
        credit: (ppoi.charged_amount.to_f - ppoi.pending_pos.sum(&:warehouse_received_cost_in_units).to_f + ppoi.adjustment_amount.to_f),
        adjustment_amount: ppoi.adjustment_amount.to_f,
        adjustment_reason: ppoi.adjustment_reason,
        adjustment_date: ppoi.adjustment_date
      }
    end
    render json: { total_records: total_records, pending_po_indices: pending_po_indices}, status: 200
  end

  def items_after_approval
    ((render json: {success: false, message: 'Missing Parameter!'}, status: 422);return) if [params[:user_id], params[:po_code]].any?(&:blank?)
    ppoi = PendingPoIndex.where('pending_po_indices.po_code LIKE ? or pending_po_indices.po_name LIKE ?', "%#{params[:po_code]}%", "%#{params[:po_code]}%").joins(vendor: :user).where(users: {id: params[:user_id]}).last
    ((render json: {success: false, message: 'Po is not approved yet!'}, status: 422);return) if ppoi.invoice_approved_at.blank?
    items = ppoi.pending_pos.joins(:work_orders).where("outbound_shipments.created_at > ?", ppoi.invoice_approved_at).distinct
    pending_pos = []
    items.each do |item|
      received_quantity = item.work_orders.where("created_at > ?", ppoi.invoice_approved_at).sum(&:received_quantity_in_units)
      pending_pos << {item_name: item.vendoritem.title, vendor_sku: item.vendoritem.vendorsku, upc: item.vendoritem.vendorasin.upc, vendor: item.vendoritem.vendor, unit_cost: item.cost, warehouse_received_quantity_in_units: received_quantity, warehouse_received_cost_in_units: (item.cost * received_quantity) }
    end
    render json: { success: true, items: pending_pos}, status: 200
  end

  def inventory_levels_summary
    stats_by_po_status, stats_by_location = InventoryLevelsStatsService.new(current_user).generate_stats
    render json: {
      success: true,
      inventory_level_stats: {
        stats_by_po_status: stats_by_po_status,
        stats_by_location: stats_by_location
      }
    }, status: 200
  end

  def items_before_approval
    ppois = PendingPoIndex.where.not(invoice_approved_at: nil).where(invoice_urls: nil)
    pos = []
    ppois.each do |ppoi|
      items = ppoi.pending_pos.joins(:work_orders).where("outbound_shipments.created_at <= ?", ppoi.invoice_approved_at).distinct
      pending_pos = []
      items.each do |item|
        received_quantity = item.work_orders.where("created_at <= ?", ppoi.invoice_approved_at).sum(&:received_quantity_in_units)
        pending_pos << {item_name: item.vendoritem.title, vendor_sku: item.vendoritem.vendorsku, upc: item.vendoritem.vendorasin.upc, vendor: item.vendoritem.vendor, unit_cost: item.cost, warehouse_received_quantity_in_units: received_quantity, warehouse_received_cost_in_units: (item.cost * received_quantity) }
      end
      pos << {id: ppoi.id, po_code: ppoi.formatted_po_name, items: pending_pos, user_id: ppoi.vendor.user.id, user: ppoi.vendor.user}
    end
    render json: { success: true, pos: pos}, status: 200
  end

  def presigned_url
    Aws.config[:s3] = {
      region: 'us-west-1',
      credentials: Aws::Credentials.new(
        ENV['AWS_ACCESS_KEY_ID'],
        ENV['AWS_SECRET_ACCESS_KEY']),
      retry_limit: 0
    }
    presigner = Aws::S3::Presigner.new(client: Aws::S3::Client.new)
    amz_params = {
      bucket: ENV["AWS_BUCKET_FOR_FILE_UPLOAD"],
      key: params[:file_name],
      content_type: 'application/pdf',
      acl: 'public-read',
      expires_in: 86400,
    }
    url = presigner.presigned_url(:put_object, amz_params)
    render json: {
      url: url,
    }
  end

  def users
    users = User.joins(vendors: :pending_po_indices).where(pending_po_indices: {po_for_distro: true}).distinct
    render json: {success: true, users: users_hash(users)}, status: 200
  end

  def add_invoice_url
    ((render json: {success: false, message: "Missing Parameter!"}, status: 422);return) unless params[:file_link]
    @ppo_index.invoice_urls << params[:file_link]
    @ppo_index.save
    render json: {success: true, pending_po_index: @ppo_index}, status: 200
  end

  def amount_adjsutment
    @pending_po_index = PendingPoIndex.find_by_po_code(params[:po_code]) || PendingPoIndex.find_by_po_name(params[:po_code])
    ((render json: {success: false, message: "Invalid Pending Po Index."}, status: 404);return) if @pending_po_index.present? || current_user.id != @pending_po_index&.distro_user_id
    user = @pending_po_index.vendor.user
    credit_before = user.credit_amount.to_f
    user.update_attributes(credit_amount: user.credit_amount.to_f + params[:adjustment_amount].to_f)
    user.reload
    @pending_po_index.distro_histories.create(action_time: DateTime.now, action_type: "manual", credit: user.credit_amount, credit_used: params[:adjustment_amount].to_f ,amount: params[:adjustment_amount].to_f, credit_before: credit_before, reason: params[:adjustment_reason])
    render json: {success: true, message: "Adjusment Done Successfully!"}, status: 200
  end

  def payment_history
    if params[:user_id].present?
      distro_histories = DistroHistory.left_outer_joins(pending_po_index: [vendor: :user]).where(users: {id: params[:user_id]}).order('distro_histories.created_at ASC')
    else
      distro_histories = @ppo_index.distro_histories.order('distro_histories.created_at ASC')
    end
    render json: {success: true, payment_history: distro_histories}, status: 200
  end

  def po_data_stats
    address_ids = current_user.company.addresses.ids
    addresses = Address.where(id: address_ids)
    pending_po_indices = PendingPoIndex.incomplete(address_ids).where.not(received_at: nil)
    ppos_today = pending_po_indices.today
    stats = {
      checked_in_units: (pending_po_indices.map(&:checked_in_units).sum - pending_po_indices.map(&:received_units).sum),
      checked_in_pos: pending_po_indices.count - pending_po_indices.joins(:pending_pos).where("received_quantity > 0").distinct.count,
      received_today: OutboundShipment.today.where(po_name: PendingPoIndex.incomplete(address_ids).map(&:po_code)).sum(&:received_quantity),
      checked_in_today: (ppos_today.map(&:checked_in_units).sum)
    }
    render json: {stats: stats, status: 200, success: true, message: "Successfully Fetched!"}
  end

  def units_arrived_in_not_recieved_info
    address_ids = current_user.company.addresses.ids
    addresses = Address.where(id: address_ids)
    pending_po_indices = PendingPoIndex.incomplete(address_ids).where.not(received_at: nil)
    records = []
    pending_po_indices.each do |pending_po_index|
      arrrived_units = pending_po_index.checked_in_units
      received_units = pending_po_index.received_units
      records << {
        po_code: pending_po_index.po_code,
        arrived_units: arrrived_units,
        received_units: received_units,
        units_arrived_not_recieved: arrrived_units - received_units,
        received_at: pending_po_index.received_at
      }
    end
    render json: {success: true, records: records}
  end

  private

  def set_pending_po_index
    @ppo_index = PendingPoIndex.find_by(id: params[:id])
    ((render json: {success: false, message: "Invalid Pending Po Index."}, status: 404);return) unless @ppo_index
  end

  def pending_po_indices_params
    params[:pending_po_index] = (JSON.parse(params[:pending_po_index]) rescue params[:pending_po_index])
    params.require(:pending_po_index).permit(
      :po_name,
      :po_code,
      :tracking_number,
      :company_address_id,
      :order_id,
      :po_credit_amount,
      :pending_status,
      :is_credit_added,
      :invoice_approved_at,
      :is_skip_surcharge,
      :credit_charge,
      :case_packed,
      :invoice_urls => []
    )
  end

  def set_pending_po_indices
    params[:filters_hash] = JSON.parse(params[:filters_hash]) rescue params[:filters_hash]
    query = FiltersService.generate_query(params[:filters_hash], "pending_po_indices")
    pending_po_indices =  if current_user.admin? || current_user.owner_worker?
                            PendingPoIndex.where(storage_status: nil).where(query).joins(vendor: :user)
                          elsif current_user.warehouse_worker?
                            current_user.warehouse_manager.pending_po_indices.where(storage_status: nil).where(query).joins(vendor: :user)
                          else
                            current_user.pending_po_indices.where(storage_status: nil).where(query).joins(vendor: :user)
                          end
    pending_po_indices = pending_po_indices.includes(:pending_pos).where(users: {id: params[:user_id]}) if current_user.admin? && params[:user_id]
    return pending_po_indices
  end

  def all_users_po_stats
    PoStat.select("sum(order_quantity) as order_quantity,
                   sum(order_cost) as order_cost,
                   sum(quantity_on_invoice) as quantity_on_invoice,
                   sum(cost_on_invoice) as cost_on_invoice,
                   sum(warehouse_received_quantity) as warehouse_received_quantity,
                   sum(warehouse_received_cost) as warehouse_received_cost,
                   sum(shipped_to_amz_quantity) as shipped_to_amz_quantity,
                   sum(shipped_to_amz_cost) as shipped_to_amz_cost,
                   sum(warehouse_pending_quantity) as warehouse_pending_quantity,
                   sum(warehouse_pending_cost) as warehouse_pending_cost,
                   sum(amz_received_quantity) as amz_received_quantity,
                   sum(amz_received_cost) as amz_received_cost,
                   sum(reimbursed_quantity) as reimbursed_quantity,
                   sum(reimbursed_cost) as reimbursed_cost"
                  ).first
  end

end
