class Api::V2::DropShipsController < ActionController::API
  before_action :authenticate_user!, except: [:by_search]
  before_action :set_drop_ship_mapping, only: [:update, :destroy]
  impersonates :user

  def index
    per_page = params[:per_page] || 10
    page_no = params[:page_no] || 1
    user = current_user.warehouse_worker? ? current_user.warehouse_manager : current_user
    params[:filters_hash] = JSON.parse(params[:filters_hash])
    map_filters(params[:filters_hash])
    drop_ship_mappings = user.drop_ship_mappings
    drop_ship_mappings = drop_ship_mappings.where('site_identifier LIKE :search OR amazon_identifier LIKE :search', search: "%#{@search}%")
    drop_ship_mappings = drop_ship_mappings.where(process_status: @process_status) if @process_status.present?
    drop_ship_mappings = drop_ship_mappings.where(is_two_step_shipping: @is_two_step_shipping) if @is_two_step_shipping.present?
    drop_ship_mappings = dimensions_filtering(drop_ship_mappings) if @user_dimensions == true
    total_records = drop_ship_mappings.count
    drop_ship_mappings = drop_ship_mappings.page(page_no.to_i).per(per_page.to_i).as_json({ nothing: true })
    skus = drop_ship_mappings.map{|drop_ship_map| drop_ship_map['amazon_identifier'] }
    all_mappings_dimensions = Vendorasin.joins(:seller_skus).where(seller_skus: { sku: skus }).select(:packageweight, :packageheight,:packagelength, :packagewidth, :sku).as_json
    drop_ship_mappings.each do |drop_ship_map|
      dimensions = all_mappings_dimensions.select{ |dimensions| dimensions['sku'] == drop_ship_map['amazon_identifier'] }.first
      drop_ship_map.merge!({'dimensions': {}}) if dimensions.blank?
      next if dimensions.blank?
      dimensions.delete('id')
      dimensions.delete('sku')
      drop_ship_map.merge!({ 'dimensions': dimensions})
    end
    render json: { status: true, message: 'Added successfully!', total_records: total_records, drop_ship_mappings: drop_ship_mappings }, status: 200
  end

  def by_search
    auth_token = request.headers['Authorization']
    begin
      email = JSON.parse(Base64.decode64(auth_token.split('.')[1]))['email']
      ((render json: {status: false, message: "Invalid User Email!"}, status: 422);return) unless email
      user = User.find_by_email(email)
      ((render json: { success: false, message: 'Unauthorized! Invalid Auth Token' }, status: 422);return) unless user
      user = user.warehouse_worker? ? user.warehouse_manager : user
      drop_ship_mappings = user.drop_ship_mappings.where(amazon_identifier: params[:skus]) if params[:skus].present?
      render json: {status: true, message: "Added successfully!", drop_ship_mappings: drop_ship_mappings.as_json(email: email)}, status: 200
    rescue => e
      ((render json: {success: false, message: "An error occured! #{e.class.to_s}"}, status: 422);return)
    end
  end

  def create
    ((render json: {status: false, message: "Invalid file."}, status: 422);return) unless params[:file_path]
    csv_rows = JSON.parse open(URI.escape(params[:file_path])) {|f| f.read }
    @user = current_user.warehouse_worker? ? current_user.warehouse_manager : current_user
    columns = [:user_id, :site_name, :site_identifier, :amazon_identifier, :bundle_quantity]
    values = []
    csv_rows.each do |row|
      values << [
        @user.id,
        row["site_name"],
        row["site_identifier"],
        row["amazon_identifier"],
        row["bundle_quantity"]
      ]
    end

    update_check = @user.drop_ship_mappings.count.zero?
    DropShipMapping.import(columns, values, on_duplicate_key_update: [:bundle_quantity])
    update_two_step_per_sku(@user) if @user.two_step_shipping_status
    @message = "Added successfully!"
    check_or_subscribe()
    DropShipService.new.fill_sqs_queue_for_given_user(@user.id)
    @user.update_crendetial_over_ao if update_check
    render json: {status: true, message: @message}, status: 200
  end

  def all_two_step_shipping_status
    ((render json: {status: false, message: "Invalid Arguements!"}, status: 422);return) if params['two_step_shipping_status'].blank?
    user = current_user.warehouse_worker? ? current_user.warehouse_manager : current_user
    user.update(two_step_shipping_status: params['two_step_shipping_status'])
    if params['two_step_shipping_status'].include?('true')
      update_two_step_per_sku(user)
      render json: {status: true, message: "Successfully turned on 2-Step Shipping."}, status: 200
    else
      user.drop_ship_mappings.update_all(is_two_step_shipping: false)
      render json: {status: true, message: "Successfully turned off 2-Step Shipping."}, status: 200
    end
  rescue=>e
      ((render json: {status: false, message: "An error(#{e}) occured!" }, status: 422);return)
  end

  def find_by_query
    ((render json: {message: "Missing Parameter!", success: true}, status: 422);return) if params[:identifier].blank?
    user = current_user.warehouse_worker? ? current_user.warehouse_manager : current_user
    drop_ship_mappings = user.drop_ship_mappings.where(amazon_identifier: params[:identifier])
    render json: {status: true, message: "Fetched Successfully!", drop_ship_mappings: drop_ship_mappings.as_json}, status: 200
  end

  def update
    @drop_ship_mapping.update(drop_ship_params)
    render json: {status: true, message: "Updated Successfully", drop_ship_mapping: @drop_ship_mapping.as_json}, status: 200
  end

  def destroy
    @drop_ship_mapping.destroy
    render json: {status: true, message: "Deleted Successfully"}, status: 200
  end

  def set_drop_ship_mapping
    @drop_ship_mapping = DropShipMapping.find_by(id: params[:id])
    ((render json: {success: false, message: "Drop Ship Mapping is not valid."}, status: 422);return) unless @drop_ship_mapping
  end

  def check_or_subscribe
    begin
      mws_client.register_destination(ENV["FEED_PROCESSING_QUEUE_URL"], @user.mws_market_place_id)
      mws_client.create_subscription("FeedProcessingFinished", ENV["FEED_PROCESSING_QUEUE_URL"], @user.mws_market_place_id)
      true
    rescue Exception => e
      @message = " With following exception: #{e.message}"
      false
    end
  end

  def mws_client
    client = MWS::Subscriptions::Client.new(
      marketplace: @user.mws_market_place_id,
      merchant_id: @user.seller_id.to_s.upcase,
      aws_access_key_id: ENV["AWS_ACCESS_KEY_ID"],
      aws_secret_access_key: ENV["AWS_SECRET_ACCESS_KEY"],
      auth_token: @user.mws_access_token)
  end

  def map_filters(filters_hash)
    return if filters_hash.blank? || filters_hash[:filters].blank?
    filters_hash[:filters].each do |filter|
      case filter[:field]
      when "keyword"
        @search = filter[:value]
      when "user_status"
        @user_status = filter[:value]
      when "process_status"
        @process_status = filter[:value]
      when "date_range"
        @start_date = filter[:value][:start_date]
        @end_date = filter[:value][:end_date]
      when "is_two_step_shipping"
        @is_two_step_shipping = filter[:value]
      when "skus"
        @skus = filter[:value]
      when "user_dimensions"
        @user_dimensions = filter[:value]
      end
    end
  end

  def orders
    per_page   = params[:per_page] || 10
    page_no   = params[:page_no] || 1

    params[:filters_hash] = JSON.parse(params[:filters_hash])
    map_filters(params[:filters_hash])
    skus = current_user.drop_ship_mappings.pluck(:amazon_identifier)
    order_items = MwsOrderItem.where(sku: skus).left_outer_joins(:mws_order).where(mws_orders: {user_id: current_user.id})
    order_items = order_items.where('mws_order_items.sku LIKE :search OR mws_order_items.asin LIKE :search OR mws_order_items.product_name LIKE :search OR mws_orders.amazon_order_id LIKE :search', search: "%#{@search}%") if @search.present?
    order_items = order_items.where('mws_order_items.user_status LIKE :search', search: "%#{@user_status}%") if @user_status.present?
    order_items = order_items.where("mws_orders.purchase_date > ? AND mws_orders.purchase_date < ?", @start_date.to_date.beginning_of_day, @end_date.to_date.end_of_day) if @start_date.present? && @end_date.present?
    total_records = order_items.count
    render json: {success: true, orders: order_items.page(page_no.to_i).per(per_page.to_i).as_json, total_records: total_records}, status: 200
  end

  def combine_stats
    skus = current_user.drop_ship_mappings.pluck(:amazon_identifier)
    order_items = MwsOrderItem.where(sku: skus).left_outer_joins(:mws_order).where(mws_orders: {user_id: current_user.id})
    stats = {
      total_refunded: order_items.where(user_status: "Refunded").sum(&:quantity),
      total_purchased: order_items.ordered.sum(&:quantity),
      total_profit: order_items.ordered.sum{|order_item| (order_item.item_price.to_f - order_item.retailer_purchase_cost.to_f - order_item.estimated_fees)}.round(2),
      total_sales: order_items.ordered.sum(&:item_price)
    }
    render json: {success: true, combine_stats: stats}, status: 200
  end

  def update_user_status_and_card
    mws_order_item =  MwsOrderItem.find_by(id: [params[:mws_order_item_id]])
    mws_order_item.update(mws_order_item_params)
    render json: {status: true, message: "Updated Successfully"}, status: 200
  end

  private

  def drop_ship_params
    params[:drop_ship] = JSON.parse(params[:drop_ship])
    params.require(:drop_ship).permit(
      :bundle_quantity,
      :is_two_step_shipping
    )
  end

  def mws_order_item_params
    params[:mws_order_item] = JSON.parse(params[:mws_order_item])
    params.require(:mws_order_item).permit(
      :user_status, :credit_card
    )
  end

  def update_two_step_per_sku(user)
    skus = user.drop_ship_mappings.pluck(:amazon_identifier)
    available_identifiers =  Vendorasin.joins(:seller_skus).where(seller_skus: { sku: skus }).where.not(packageweight: [nil, 0]).pluck(:sku)
    available_identifiers += Vendorasin.joins(:seller_skus).where(seller_skus: { sku: skus }).where.not(packagelength: [nil, 0], packageheight: [nil, 0], packagewidth: [nil, 0]).pluck(:sku)
    user.drop_ship_mappings.where(amazon_identifier: available_identifiers.uniq).update_all(is_two_step_shipping: true)
  end

  def dimensions_filtering(drop_ship_mappings)
    skus = drop_ship_mappings.pluck(:amazon_identifier)
    available_identifiers =  Vendorasin.joins(:seller_skus).where(seller_skus: { sku: skus }).where.not(packageweight: [nil, 0]).pluck(:sku)
    available_identifiers += Vendorasin.joins(:seller_skus).where(seller_skus: { sku: skus }).where.not(packagelength: [nil, 0], packageheight: [nil, 0], packagewidth: [nil, 0]).pluck(:sku)
    drop_ship_mappings.where.not(amazon_identifier: available_identifiers)
  end
end
