class Api::V2::PosController < ActionController::API
  before_action :authenticate_user!

  include VendoritemsHelper

  def presiged_url
    content_type = params[:content_type].present? ? params[:content_type] : 'application/json'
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
      content_type: content_type,
      acl: 'public-read',
      expires_in: 86400,
    }
    url = presigner.presigned_url(:put_object, amz_params)
    render json: { url: url }
  end

  def create
    ((render json: {status: false, message: 'Invalid file.'}, status: 422);return) unless params[:file_path]
    read_file = open(URI.escape(params[:file_path])) { |f| f.read }
    vendors_json = JSON.parse(read_file) if read_file.present?
    ((render json: { status: false, message: 'Invalid file.' }, status: 422);return) unless vendors_json.present?
    vendoritem_ids = []
    sku_data, buy_qty_data, bundle_quantity_data, case_quantity_data, ship_fee_data, small_light, variety_pack =  {}, {}, {}, {}, {}, {}, {}
    vendors_json.each do |v|
      vendoritem_id = ProcessVendorAndPoService.new.get_vendoritem_new(v)
      byebug
      next if vendoritem_id.nil?

      vendoritem_ids << vendoritem_id
      sku_data[vendoritem_id] = v['sellerSku'].to_s.strip
      buy_qty_data[vendoritem_id] = v['buyQuantity']
      bundle_quantity_data[vendoritem_id] = v['bundleQuantity']
      case_quantity_data[vendoritem_id] = v['caseQuantity']
      ship_fee_data[vendoritem_id] = v['shipFee'].to_f
      small_light[vendoritem_id] = v['smallAndLight']
      variety_pack[vendoritem_id] = v['varietyPack']
    end
    vendor = Vendor.find_by_id(vendors_json[0]['vendorId'])
    vendor.update(file_as_po_name: params[:po_name])
    response = send_vendoritem_to_po(vendoritem_ids, sku_data, buy_qty_data, bundle_quantity_data, case_quantity_data, ship_fee_data, small_light, variety_pack)
    render json: { status: response[:result], message: response[:msg] }
  end

  def vendors
    vendors = if current_user.admin?  || current_user.owner_worker?
                Vendor.joins(:pos).distinct.select("vendors.id, vendors.name")
              elsif current_user.warehouse_worker?
                current_user.warehouse_manager.vendors.joins(:pending_po_indices).distinct.select("vendors.id, vendors.name")
              else
                current_user.vendors.joins(:pending_po_indices).distinct.select("vendors.id, vendors.name")
              end

    render json: { vendors: vendors.as_json({all_fields: false}), total_records: vendors.count }, status: 200
  end

  private

  def send_vendoritem_to_po(ids, sku_data={}, buy_qty_data={}, bundle_quantity_data={}, case_quantity_data={}, ship_fee_data={}, small_light={}, variety_pack={})
    vendoritems = Vendoritem.where(id: ids)
    return {success: false, msg: 'There is no valid items.'} if vendoritems.length == 0
    vendor_id = vendoritems[0].vendor_id

    new_ids = vendoritems.pluck(:id)
    return {result: false, msg: 'Selected items are already existed on PO'} if new_ids.length ==  0

    new_ids.each do |id|
      po = Po.where(vendoritem_id: id).first_or_create
      po.order_quantity = buy_qty_data[id].to_i unless buy_qty_data[id].blank?
      po.bundle_quantity = bundle_quantity_data[id].to_i
      po.case_quantity = case_quantity_data[id].to_i if case_quantity_data[id]
      po.automatic_generated = false
      po.ship_fee = ship_fee_data[id].to_f
      po.feed_id = nil
      po.small_light = small_light[id]
      po.variety_pack = variety_pack[id]
      po.save
    end
    SyncPoInformationInVendor.new.perform(vendor_id)
    PoRefreshWorker.perform_async(vendor_id)
    return {result: true, vendor_id: vendor_id, msg: 'Successfully created vendoritems and pos.'}
  end

end
