class SaleStatsByOrdersService < ApplicationService
  attr_accessor :user, :start_date, :end_date, :exclude_cost

  ORDERS_WITH_SKU_STATS_SQL = <<-SQL.squish
    SUM(mws_order_items.quantity * (seller_skus.pack_count * seller_skus.cost)) AS total_sale_cost_price
  SQL

  def initialize(ids:, user:, start_date:, end_date:)
    @user       = user
    @start_date = start_date
    @end_date   = end_date
    @ids = ids
  end

  def call
    return unless user

    stats
  end

  private

  def stats
    if @ids.present?
      orders_with_items = MwsOrder.where(FiltersService.purchase_date_query_string(start_date, end_date)).valid.where(sales_channel: "Amazon.com", user_id: @ids)
    else
      orders_with_items = @user.mws_orders.where(FiltersService.purchase_date_query_string(start_date, end_date)).valid.where(sales_channel: "Amazon.com")
    end
    orders_with_items = orders_with_items.joins(:mws_order_items)
    orders_with_sku = orders_with_items.joins(mws_order_items: :seller_sku).select(ORDERS_WITH_SKU_STATS_SQL).first
    aggregate_data_hash(orders_with_items, orders_with_sku)
  end

  def aggregate_data_hash(orders_with_items, orders_with_sku)
    {
      total_units_sold: orders_with_items.sum("mws_order_items.quantity").to_i,
      total_sale_amount: orders_with_items.sum("mws_order_items.item_price").to_f,
      total_sale_cost_price: orders_with_sku.total_sale_cost_price.to_f,
      orders_count: orders_with_items.count
    }
  end

end
