class Api::V2::PendingPoIndicesController < ActionController::API
  impersonates :user

  def index
    params[:filters_hash] = JSON.parse(params[:filters_hash])
    query = FiltersService.generate_query(params[:filters_hash], "pending_po_indices")
    pending_po_indices =  if current_user.admin?
                            PendingPoIndex.where(query).joins(vendor: :user)
                          else
                            current_user.pending_po_indices.where(query).joins(vendor: :user)
                          end

    total_records = pending_po_indices.count
    render json: {
      total_records: total_records,
      pending_po_indices: pending_po_indices.page(params[:page_num] || 1).per(params[:per_page] || 10)
                          .as_json(methods: [:order_qty, :order_e_cost, :confirmed_qty, :confiremd_e_cost, :received_quantity, :total_shipped_pack, :sku_count, :missing_quantity],
                          include: [{pending_pos: {include: [:vendoritem, :inbound_shipment_items, :inbound_shipplan_items]}}, {vendor: {include: [:warehouse_vendor, user: {methods: :full_name}]}}])
    }
  end

  def show
    # params[:filters_hash] = "{\"filters\":[{\"field\": \"keyword\",\"operator\": \"like\",\"value\": \"UARDIA\"}] }"
    params[:filters_hash] = JSON.parse(params[:filters_hash])
    query = FiltersService.generate_query(params[:filters_hash], "pending_pos")
    ppo_index = PendingPoIndex.find_by(id: params[:id])
    ((render json: {success: false, message: "Invalid Pending Po Index."}, status: 404);return) unless ppo_index
    ppos = ppo_index.pending_pos.joins(:pending_po_index, vendoritem: :seller_sku).where(query)
    total_records = ppos.count
    ppos = ppos.page(params[:page_num] || 1).per(params[:per_page] || 10)
    render json: {success: true, pending_po_index: ppo_index, pending_pos: ppos.as_json({ all_info: true }), total_records: total_records}
  end

  def get_ppoi
    ppo_index = PendingPoIndex.find_by(id: params[:id])
    ((render json: {success: false, message: "Invalid Pending Po Index."}, status: 404);return) unless ppo_index
    ((render json: {success: false, message: "Buy Quantity(Singles) must be divisible by Case Quantity!"}, status: 422);return) if ppo_index.pending_pos.map(&:boxes).sum > 0
    ((render json: {success: false, message: "Buy Quantity(Singles) must be divisible by Bundle Quantity!"}, status: 422);return) if ppo_index.pending_pos.map(&:bundles).sum > 0
    ((render json: {success: false, message: "Case Quantity must be divisible by Bundle Quantity!"}, status: 422);return) if ppo_index.pending_pos.map(&:packs).sum > 0
    render json: {success: true, pending_po_index: ppo_index, pending_pos: ppo_index.pending_pos.as_json({ all_info: true })}, status: 200
  end

  def vendors
    vendors = if current_user.admin?
                Vendor.joins(:pending_po_indices).distinct.select("vendors.id, vendors.name")
              else
                current_user.vendors.joins(:pending_po_indices).distinct.select("vendors.id, vendors.name")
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
    render json: {success: true, message: "Labels are in progress!", pending_po_index: {labels_status: @pending_po_index.labels_status}}, status: 200
  end

  def generate_labels_for_shipments
    @pending_po_index = PendingPoIndex.find_by_id(params[:id])
    ((render json: {success: false, message: "Pending Po Index is not valid."}, status: 404);return) if @pending_po_index.nil?
    ((render json: {success: false, message: "Missing Paramters!"}, status: 404);return) if [params[:to_emails], params[:cc_emails]].any?(&:blank?)
    begin
      process_labels()
    rescue => e
      @pending_po_index.update(labels_status: "Error", labels_error_message: e.message)
    end
    render json: {success: true, message: "Labels are in progress!"}, status: 200
  end

  def process_labels
    data_by_shipments = []
    @pending_po_index.pending_pos.each do |pending_po|
      next if pending_po.case_quantity <= 1
      pending_po.inbound_shipment_items.each do |inbound_shipment_item|
        data_by_shipments << {shipment_name: inbound_shipment_item&.inbound_shipment&.shipment_name, shipment_id: inbound_shipment_item&.inbound_shipment&.shipment_id, asin: pending_po.vendoritem&.vendorasin&.asin, quantity_to_be_boxed: pending_po.order_quantity/pending_po.bundle_quantity, box_count: pending_po.order_quantity/pending_po.case_quantity}
      end
    end
    @user = @pending_po_index.vendor.user
    po_name = @pending_po_index.po_code || @pending_po_index.po_name
    fba_labels_raw_data = []
    data_by_shipments.group_by { |d| d[:shipment_id] }.each do |shipment_id, raw_data|
      @label_data = ""
      @asin_info = []
      @quantity = 0
      @box_count = 0
      @shipment_id = shipment_id
      @shipment_name = raw_data.first[:shipment_name] if raw_data.first.present?
      raw_data.group_by { |d| d[:asin] }.each do |asin, pending_pos|
        next if asin.blank?
        quantity_by_asin = pending_pos.map { |pending_po| pending_po[:quantity_to_be_boxed].to_i }.sum
        @box_count += pending_pos.map { |pending_po| pending_po[:box_count].to_i }.sum
        shipment_str = "AMZN,PO:#{shipment_id},"
        @label_data += shipment_str
        @label_data += "ASIN:#{asin},QTY:#{quantity_by_asin},"
        @asin_info << {asin: asin, quantity: quantity_by_asin}
        @quantity += quantity_by_asin.to_i
      end

      pdf = WickedPdf.new.pdf_from_string(
        render_to_string(:template => 'outbound_shipments/2d_label_for_bulk.html.erb', :layout => 'layouts/pdf_email.html.erb'),
        page_size: 'Letter',
        :page_height => 60,
        :page_width => 60,
        :margin => {
          top: 1,
            bottom:0,
            left:0,
            right:0
          },
      )
      dir = Rails.root.join('public', 'pdfs', po_name, shipment_id)
      FileUtils.mkdir_p(dir)
      File.open("#{dir}/2d-labels.pdf", 'wb') {|f| f.write pdf }
      fba_labels_raw_data << {shipment_id: shipment_id, dir: dir}
    end
    @pending_po_index.update(labels_status: "In Progress")
    po_folder_path = Rails.root.join('public', 'pdfs', po_name)
    FileUtils.mkdir_p(po_folder_path)
    GenerateFbaLabels.perform_async(@pending_po_index.id, po_folder_path, fba_labels_raw_data, @user.id, params[:to_emails], params[:cc_emails])
  end

  def update
    @pending_po_index = PendingPoIndex.find_by(id: params[:id])
    @pending_po_index.update(pending_po_indices_params)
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

  def destroy
    @pending_po_index = PendingPoIndex.find_by(id: params[:id])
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
    if params[:invoice_file].try(:original_filename) == 'blob'
      params[:invoice_file].original_filename << '.pdf'
    end

    @pending_po_index.update(invoice_file: params[:invoice_file])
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

  private

  def pending_po_indices_params
    params[:pending_po_index] = (JSON.parse(params[:pending_po_index]) rescue params[:pending_po_index])
    params.require(:pending_po_index).permit(
      :po_name,
      :tracking_number,
      :order_id
    )
  end

end
