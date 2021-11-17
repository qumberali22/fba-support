class Api::V3::FilesController < ActionController::API

  def fetch_all_users_clients
    clients_data = []
    @users = User.where(mws_key_valid: true)
    @users.each do |user|
      clients_data << {
        user_id: user.id,
        merchant_id: user.try(:seller_id).try(:presence).to_s.upcase,
        mws_market_place_id: user.try(:mws_market_place_id).try(:presence),
        auth_token: user.try(:mws_access_token).try(:presence)
      }
    end
    render json: {clients_data: clients_data}
  end

  def update_mws_key_status
    @user = User.find_by(id: params[:user_id])
    @user.update(mws_key_valid: false)
    render json: {message: "Updated Successfully!"}
  end

  def vendorasin_bulk_import
    Vendorasin.import(params[:columns], params[:records].as_json, on_duplicate_key_update: params[:columns] - ["asin"])
    render json: {message: "Imported Successfully!"}
  end

  def brand_bulk_import
    Brand.import(params[:columns], params[:brand_records].as_json, on_duplicate_key_ignore: true)
    brands = Brand.where(name: params[:brand_records].as_json.map{|brand| brand["name"]})
    render json: {brands: brands, message: "Brand Imported Successfully!"}
  end

  def product_type_bulk_import
    ProductType.import(params[:columns], params[:product_records].as_json, on_duplicate_key_ignore: true)
    product_types = ProductType.where(name: params[:product_records].as_json.map{|product| product["name"]})
    render json: { product_types: product_types, message: "Product Type Imported Successfully!"}
  end

  def vendorasin_bulk_update_fees
    Vendorasin.import(params[:columns], params[:records].as_json, on_duplicate_key_update: params[:columns] - ["id", "asin"])
    render json: {message: "Fee Updated Successfully!"}
  end

  def vendorasin_bulk_import_igonre
    Vendorasin.import(params[:columns], params[:records].as_json, on_duplicate_key_ignore: true)
    vendorasins = Vendorasin.where(asin: params[:records].as_json.map{|vendorasin| vendorasin["asin"]})
    render json: {vendorasins: vendorasins.as_json(asin_seller_required: true)}
  end

  def vendorasins_without_outter_category
    vendorasins = Vendorasin.where(asin: params[:asins]).where("outer_category IS NULL OR outer_category = ''")
    render json: {vendorasins: vendorasins}
  end

  def vendorasins_with_outter_category
    vendorasins = Vendorasin.where(asin: params[:asins]).where.not(outer_category: nil)
    render json: {vendorasins: vendorasins}
  end

  def vendorasins
    vendorasins = Vendorasin.where(asin: params[:asins])
    render json: {vendorasins: vendorasins.as_json(asin_seller_required: true)}
  end

  def file_object
    file = FileUpload.where("file_url LIKE :search", search: "%#{params[:key]}%")
    columns_not_required_for_amazon_file = file.last.user.columns_not_required_for_amazon_file
    render json: {file: file, columns_not_required_for_amazon_file: columns_not_required_for_amazon_file}
  end

  def update_service_time
    FileUpload.find_by(id: params[:id]).update(params[:key] => Time.now)
    render json: {message: "#{params[:key]} time Update Successfully!"}
  end

  def update_error_message
    FileUpload.find_by(id: params[:id]).update(status: "errored", error_message: params[:error])
    render json: {message: "Error Updated Successfully!"}
  end

  def vendorasin_using_id_values
    vendorasins = Vendorasin.where(upc: params[:id_values]).or(Vendorasin.where(ean: params[:id_values])).or(Vendorasin.where(isbn: params[:id_values])).or(Vendorasin.where(asin: params[:asin]))
    render json: {vendorasins: vendorasins}
  end

  def vendoritem_bulk_import
    Vendoritem.import(params[:columns],
      params[:records].as_json,
      on_duplicate_key_update: [:asin, :catalog_cost, :vendortitle,
                                :upc, :vendorsku,
                                :item_description, :inbound_fee])
    render json: {message: "Imported Successfully!"}
  end

  def vendoritems
    @file_upload = FileUpload.find_by(id: params[:id])
    if !@file_upload || @file_upload.user&.vendoritems.empty?
      return render json: {success: false, vendoritems: nil}
    end

    vendor_items = @file_upload.user.vendoritems.joins(:vendorasin).where(vendor_id: @file_upload.vendor.id, vendorasins: {upc: params[:id_values]})
    .or(@file_upload.user.vendoritems.joins(:vendorasin).where(vendor_id: @file_upload.vendor.id, vendorasins: {ean: params[:id_values]}))
    .or(@file_upload.user.vendoritems.joins(:vendorasin).where(vendor_id: @file_upload.vendor.id, vendorasins: {isbn: params[:id_values]}))
    .or(@file_upload.user.vendoritems.joins(:vendorasin).where(vendor_id: @file_upload.vendor.id, vendorasins: {asin: params[:asins]})).order("vendorasins.salespermonth DESC")
    render json: {success: true, vendoritems: vendor_items.as_json(asin_seller_required: true)}
  end

  def update_output_url
    @file_upload = FileUpload.find_by(id: params[:file_id])
    @file_upload.update(output_file_name: params[:output_file_name], output_file_url: params[:output_file_url])
    render json: {message: "Output File URL Updated Successfully!"}
  end

  def update_file_progress
    @file_upload = FileUpload.find_by(id: params[:file_id])
    @file_upload.update(progress: params[:progress])
    render json: {message: "Progress Updated!"}
  end

  def update_file_progress_status
    @file_upload = FileUpload.find_by(id: params[:file_id])
    @file_upload.update(progress: params[:progress], status: "finalizing")
    render json: {message: "Progress and Status Updated!"}
  end

  def update_ecs_task_id
    @file_upload = FileUpload.where("file_url LIKE :search", search: "%#{params[:key]}%").first
    @file_upload.update(ecs_task_id: params[:ecs_task_id])
    render json: {message: "ECS Task Id Updated Successfully!"}
  end

end
