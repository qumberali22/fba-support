class Api::V3::FilesController < ActionController::API

  def fetch_all_users_clients
    clients_data = []
    @users = User.where(mws_key_valid: true)
    @users.each do |user|
      clients_data << {
        user_id: user.id,
        merchant_id: user.try(:seller_id).try(:presence),
        mws_market_place_id: user.try(:mws_market_place_id).try(:presence),
        auth_token: user.try(:mws_access_token).try(:presence)
      }
    end
    render json: {clients_data: clients_data}
  end

  def update_mws_key_status
    @user = User.find_by(id: params[:user_id])
    @user.update(mws_key_valid: false)
    render json: {message: "Update Successfully!"}
  end

  def vendorasin_bluck_import
    params[:records].flatten.reject(&:blank?).each_slice(400).each do |list|
      Vendorasin.import(params[:columns], list.as_json, on_duplicate_key_update: params[:columns] - ["asin"])
    end
    render json: {message: "Import Successfully!"}
  end

  def brand_and_product_type
    product_type = ProductType.find_or_create_by(name: params[:product_type_name])
    brand = Brand.find_or_create_by(name: params[:brand_name])
    render json: { product_type: product_type, brand: brand}
  end

  def brand_bluck_import
    byebug
    Brand.import(params[:columns], params[:brand_records].as_json, on_duplicate_key_update: [:name])
    brands = Brand.where(name: params[:brand_records].as_json.map{|brand| brand["name"]})
    render json: {brands: brands, message: "Brand Import Successfully!"}
  end

  def product_type_bluck_import
    ProductType.import(params[:columns], params[:product_records].as_json, on_duplicate_key_update: [:name])
    product_types = ProductType.where(name: params[:product_records].as_json.map{|product| product["name"]})
    render json: { product_types: product_types, message: "Product Type Import Successfully!"}
  end

  def vendorasin
    vendor_asin = Vendorasin.find_by(asin: params[:asin])
    render json: {vendorasin: vendor_asin}
  end

  def create_vendorasin
    vendor_asin = Vendorasin.find_or_create_by(asin:  params[:asin])
    render json: {vendorasin: vendor_asin}
  end

  def update_vendorasin_commission_fee
    vendor_asin = Vendorasin.find_by(asin: params[:asin])
    vendor_asin.update(commissionpct: params[:commissionpct].to_i, commissiionfee: params[:commissiionfee].to_f)
    render json: {message: "Commission fee Update Successfully!"}
  end

  def update_vendorasin_variableclosing_fee
    vendor_asin = Vendorasin.find_by(asin: params[:asin])
    vendor_asin.update(variableclosingfee: params[:variableclosingfee].to_f)
    render json: {message: "Variableclosing Fee Update Successfully!"}
  end

  def update_vendorasin_fbafee
    vendor_asin = Vendorasin.find_by(asin: params[:asin])
    vendor_asin.update(fbafee: params[:fbafee].to_f)
    render json: {message: "Fba Fee Update Successfully!"}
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
    render json: {vendorasins: vendorasins}
  end

  def file_object
    file = FileUpload.where("file_url LIKE :search", search: "%#{params[:key]}%")
    render json: {file: file}
  end

  def update_service_time
    FileUpload.find_by(id: params[:id]).update(params[:key] => Time.now)
    render json: {message: "#{params[:key]} time Update Successfully!"}
  end

  def update_error_message
    FileUpload.find_by(id: params[:id]).update(status: "errored", error_message: params[:error])
    render json: {message: "Error Update Successfully!"}
  end

  def vendorasin_using_asin_or_id_value
    vendorasins = Vendorasin.where(params[:id_type].downcase => params[:id_value]).or(Vendorasin.where(asin: params[:asin]));
    render json: {vendorasins: vendorasins}
  end

  def vendoritem_bluck_import
    Vendoritem.import(params[:columns],
      params[:records].as_json,
      on_duplicate_key_update: [:asin, :catalog_cost, :vendortitle,
                                :upc, :vendorsku,
                                :item_description, :inbound_fee])
    render json: {message: "Import Successfully!"}
  end

  def vendoritems
    @file_upload = FileUpload.find_by(id: params[:id])
    vendor_items = @file_upload.user&.vendoritems.joins(:vendorasin).where(vendor_id: @file_upload.vendor.id, vendorasins: {params[:id_type] => params[:id_values]}).or(@file_upload.user.vendoritems.joins(:vendorasin).where(vendor_id: @file_upload.vendor.id, vendorasins: {asin: params[:asins]})).order("vendorasins.salespermonth DESC")
    render json: {vendoritems: vendor_items}
  end

  def asin_seller
    vendorasin = Vendorasin.find_by(id: params[:id])
    render json: {asin_seller: vendorasin&.asin_sellers&.first}
  end

  def seller_sku
    vendoritem = Vendoritem.find_by(id: params[:id])
    render json: {seller_sku: vendoritem&.seller_sku}
  end

  def product_type
    vendorasin = Vendorasin.find_by(id: params[:id])
    render json: {product_type: vendorasin&.product_type}
  end

  def brand
    vendorasin = Vendorasin.find_by(id: params[:id])
    render json: {brand: vendorasin&.brand}
  end

  def update_output_url
    @file_upload = FileUpload.find_by(id: params[:file_id])
    @file_upload.update(output_file_name: params[:output_file_name], output_file_url: params[:output_file_url])
    render json: {message: "Output File URL Update Successfully!"}
  end
end