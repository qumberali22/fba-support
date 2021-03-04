class Api::V2::DropShipsController < ActionController::API
  before_action :authenticate_user!
  before_action :set_drop_ship_mapping, only: [:update, :destroy]
  impersonates :user

  TOTAL_AMOUNT_FINANCIAL_EVENTS = FinancialEvent::TOTAL_AMOUNT_FINANCIAL_EVENTS.map { |s| "'#{s}'" }.join(', ').freeze
  OTHERS_FINANCIAL_EVENTS = FinancialEvent::OTHERS_FINANCIAL_EVENTS.map { |s| "'#{s}'" }.join(', ').freeze
  FINANCIALS_EVENTS_STATS_SQL = <<-SQL.squish
    amazon_order_id AS amazon_order_id,
    SUM(IF(financial_events.amazon_order_id IS NOT NULL AND financial_events.amount_type IN (#{TOTAL_AMOUNT_FINANCIAL_EVENTS}), financial_events.amount, 0)) AS amazon_fee_sum,
    SUM(IF(financial_events.amazon_order_id IS NOT NULL AND financial_events.amount_type NOT IN (#{OTHERS_FINANCIAL_EVENTS}), financial_events.amount, 0)) AS amazon_financials_sum,
    SUM(IF(financial_events.amazon_order_id IS NOT NULL AND financial_events.amount_type = 'PromotionMetaDataDefinitionValue', financial_events.amount, 0)) AS amazon_promotions_sum
  SQL

  def index
    per_page   = params[:per_page] || 10
    page_no   = params[:page_no] || 1
    user = current_user.warehouse_worker? ? current_user.warehouse_manager : current_user
    params[:filters_hash] = JSON.parse(params[:filters_hash])
    map_filters(params[:filters_hash])
    drop_ship_mappings = user.drop_ship_mappings
    drop_ship_mappings = drop_ship_mappings.where('site_identifier LIKE :search OR amazon_identifier LIKE :search', search: "%#{@search}%")
    drop_ship_mappings = drop_ship_mappings.where(process_status: @process_status) if @process_status.present?
    total_records = drop_ship_mappings.count
    render json: {status: true, message: "Added successfully!", total_records: total_records, drop_ship_mappings: drop_ship_mappings.page(page_no.to_i).per(per_page.to_i).as_json}, status: 200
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

    DropShipMapping.import(columns, values, on_duplicate_key_update: [:bundle_quantity])
    @message = "Added successfully!"
    check_or_subscribe()
    DropShipService.new.fill_sqs_queue_for_given_user(@user.id)
    render json: {status: true, message: @message}, status: 200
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
      total_purchased: order_items.where(user_status: "Ordered").sum(&:quantity),
      total_profit: order_items.where(item_status: "Shipped").sum{|order_item| profit_calculation(order_item)}.round(2)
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
      :bundle_quantity
    )
  end

  def mws_order_item_params
    params[:mws_order_item] = JSON.parse(params[:mws_order_item])
    params.require(:mws_order_item).permit(
      :user_status, :credit_card
    )
  end

  def profit_calculation(mws_order_item)
    financial_events = FinancialEvent.joins(:seller_sku).where(amazon_order_id: mws_order_item.mws_order.amazon_order_id).where(seller_skus: {sku: mws_order_item.sku})
    if financial_events.present?
      charges = financial_events.select(FINANCIALS_EVENTS_STATS_SQL).first
      profit = mws_order_item.item_price.to_f - mws_order_item.retailer_purchase_cost.to_f + charges[:amazon_fee_sum].to_f + charges[:amazon_promotions_sum].to_f + charges[:amazon_financials_sum].to_f
    else
      profit = mws_order_item.estimated_profit
    end
  end

end
