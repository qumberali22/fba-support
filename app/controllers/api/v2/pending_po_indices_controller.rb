class Api::V2::PendingPoIndicesController < ActionController::API
  impersonates :user

  def index
    params[:filters_hash] = JSON.parse(params[:filters_hash])
    query = FiltersService.generate_query(params[:filters_hash], "pending_po_indices")
    pending_po_indices =  if current_user.admin?
                            if current_user.warehouse_worker?
                              current_user.warehouse_manager.pending_po_indices.where(query).joins(vendor: :user)
                            else
                              PendingPoIndex.where(query).joins(vendor: :user)
                            end
                          else
                            current_user.pending_po_indices.where(query).joins(vendor: :user)
                          end

    total_records = pending_po_indices.count
    render json: {
      total_records: total_records,
      pending_po_indices: pending_po_indices.page(params[:page_num] || 1).per(params[:per_page] || 10)
                          .as_json(methods: [:order_qty, :order_e_cost, :confirmed_qty, :confiremd_e_cost, :received_quantity, :total_shipped_pack, :sku_count, :missing_quantity],
                          include: [{pending_pos: {include: :vendoritem}}, {vendor: {include: [:warehouse_vendor, user: {methods: :full_name}]}}])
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
    ppos = ppos.page(params[:page] || 1).per(params[:per] || 10)
    render json: {success: true, pending_po_index: ppo_index, pendin_pos: ppos.as_json({ all_info: true }), total_records: total_records}
  end

  def vendors
    vendors = if current_user.admin?
                if current_user.warehouse_worker?
                  current_user.warehouse_manager.vendors.joins(:pending_po_indices).distinct.select("vendors.id, vendors.name")
                else
                  Vendor.joins(:pending_po_indices).distinct.select("vendors.id, vendors.name")
                end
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
      :invoice_number,
      :order_id,
      :company_address_id
    )
  end

end
