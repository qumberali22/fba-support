# frozen_string_literal: true

class UserOrdersUpdater < ApplicationService
  attr_accessor :user, :client

  MWS_DEVELOPER_ID     = ENV['AWS_ACCESS_KEY_ID']
  MWS_DEVELOPER_SECRET = ENV['AWS_SECRET_ACCESS_KEY']

  def initialize(user:)
    @user   = user
    @client = create_client
  end

  def call
    return unless client

    update_orders
  end

  private

  def create_client
    return if user.nil?

    MWS.reports(marketplace: user.mws_market_place_id,
                merchant_id: user.seller_id.to_s.upcase,
                aws_access_key_id: MWS_DEVELOPER_ID,
                auth_token: user.mws_access_token,
                aws_secret_access_key: MWS_DEVELOPER_SECRET)
  end

  def update_orders
    report_request = user.mws_report_requests.readable_listed.where(report_type: '_GET_FLAT_FILE_ALL_ORDERS_DATA_BY_LAST_UPDATE_').last
    return if report_request.nil?

    report = client.get_report(report_request.report_id)&.parse
    return if report.nil?

    report_hash = report.map(&:to_h)

    report.each do |row|
      order = user.mws_orders.where(amazon_order_id: row['amazon-order-id'].to_s).first_or_create
      if update_order(order: order, report_row: row)
        update_order_item(order: order, report_row: row, report_hash: report_hash)
      end
    end

    report_request.update(report_read_status: 'read')
  end

  def update_order(order:, report_row:)
    return unless order

    order.update_attributes(
      merchant_order_id: report_row['merchant-order-id'].to_s,
      purchase_date: Time.parse(report_row['purchase-date']),
      last_updated_date: Time.parse(report_row['last-updated-date']),
      order_status: report_row['order-status'].to_s,
      fulfillment_channel: report_row['fulfillment-channel'].to_s,
      sales_channel: report_row['sales-channel'].to_s,
      order_channel: report_row['order-channel'].to_s,
      url: report_row['url'].to_s,
      ship_service_level: report_row['ship-service-level'].to_s,
      ship_city: report_row[26].to_s,
      ship_state: report_row[27].to_s,
      ship_postal_code: report_row[28].to_s,
      ship_country: report_row[29].to_s,
      reconcile_status: 'pending'
    )
  end

  def update_order_item(order:, report_row:, report_hash:)
    sku = report_row['sku'].to_s
    seller_sku = @current_user.seller_skus.where(sku: sku).first_or_create
    order_item = order.mws_order_items.where(seller_sku_id: seller_sku.id).first_or_create
    return unless order_item

    item_hash = report_hash.select { |item| item['amazon-order-id'] == order.amazon_order_id && item['sku'] == sku }
    order_item.update(
      product_name: report_row['product-name'].to_s,
      sku: sku,
      asin: report_row['asin'].to_s,
      item_status: report_row['item-status'].to_s,
      quantity: item_hash.map { |item| item['quantity'].to_i }.sum,
      currency: report_row['currency'].to_s,
      item_price: item_hash.map { |item| item['item-price'].to_f }.sum,
      item_tax: report_row['item-tax'].to_f,
      shipping_price: report_row['shipping-price'].to_f,
      shipping_tax: report_row['shipping-tax'].to_f,
      gift_wrap_price: report_row['gift-wrap-price'].to_f,
      gift_wrap_tax: report_row['gift-wrap-tax'].to_f,
      item_promotion_discount: report_row['item-promotion-discount'].to_f,
      ship_promotion_discount: report_row['ship-promotion-discount'].to_f,
      promotion_ids: report_row[30].to_s
    )

    puts order_item.id
  end
end
