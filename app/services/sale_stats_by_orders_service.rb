class SaleStatsByOrdersService < ApplicationService
  attr_accessor :user, :start_date, :end_date, :exclude_cost

  ORDERS_WITH_SKU_STATS_SQL = <<-SQL.squish
    SUM(mws_order_items.quantity * (seller_skus.pack_count * seller_skus.cost)) AS total_sale_cost_price
  SQL

  def initialize(ids:, user:, start_date:, end_date:, for_affiliate:, exclude_without_cost: false)
    @user       = user
    @start_date = start_date
    @end_date   = end_date
    @ids = ids
    @for_affiliate = for_affiliate
    @exclude_without_cost = exclude_without_cost
  end

  def call
    stats
  end

  private

  def stats
    if @ids.present?
      mws_orders = MwsOrder.where(FiltersService.purchase_date_query_string(start_date, end_date)).valid.where(sales_channel: "Amazon.com", user_id: @ids)
    else
      mws_orders = @user.mws_orders.where(FiltersService.purchase_date_query_string(start_date, end_date)).valid.where(sales_channel: "Amazon.com")
    end
    orders_with_items = mws_orders.joins(mws_order_items: :seller_sku).where(seller_skus: {skip_from_calculation: @exclude_without_cost})
    orders_with_sku = orders_with_items.select(ORDERS_WITH_SKU_STATS_SQL).first

    if @for_affiliate
      prep_fee = 0.0
      total_fee_sum = 0.0
      orders_with_items.group(:seller_sku_id).select("mws_order_items.seller_sku_id, SUM(mws_order_items.quantity) as amz_quantity").each do |f_data|
        work_orders_quantity = OutboundShipment.where.not(shipment_id: nil).joins(vendoritem: :seller_sku).where("seller_skus.id = ?", f_data[:seller_sku_id]).sum(:case_qty)
        sku = SellerSku.find_by(id: f_data[:seller_sku_id])
        total_fee_sum += ((sku&.gross_fba_fee).to_f * f_data[:amz_quantity])
        prep_fee += sku&.prep_fee.to_f * (f_data[:amz_quantity] >= work_orders_quantity ? work_orders_quantity : f_data[:amz_quantity])
      end

      missing_cost_skus = mws_orders.joins(mws_order_items: :seller_sku).where.not("seller_skus.cost > 0").pluck("seller_skus.sku").uniq
      aggregate_data_hash_for_affiliates(orders_with_items, orders_with_sku, missing_cost_skus, prep_fee, total_fee_sum)
    else
      aggregate_data_hash(orders_with_items, orders_with_sku)
    end
  end

  def aggregate_data_hash(orders_with_items, orders_with_sku)
    {
      total_units_sold: orders_with_items.sum("mws_order_items.quantity").to_i,
      total_sale_amount: orders_with_items.sum("mws_order_items.item_price").to_f,
      total_sale_cost_price: orders_with_sku.total_sale_cost_price.to_f,
      orders_count: orders_with_items.count
    }
  end

  def aggregate_data_hash_for_affiliates(orders_with_items, orders_with_sku, missing_cost_skus, prep_fee, total_fee_sum)
    total_income = orders_with_items.sum("mws_order_items.item_price").to_f
    total_net_profit = total_income.to_f - total_fee_sum.to_f.abs
    total_net_profit = (total_net_profit - orders_with_sku&.total_sale_cost_price.to_f).round(2)
    sale_price_profit = total_net_profit - prep_fee
    margin = (total_income == 0) ? 0.0 : (sale_price_profit.to_f/total_income.to_f) * 100

    {
      total_units_sold: orders_with_items.sum("mws_order_items.quantity").to_i,
      total_sale_amount: total_income,
      total_sale_cost_price: orders_with_sku.total_sale_cost_price.to_f,
      orders_count: orders_with_items.count,
      sale_price_profit: sale_price_profit,
      missing_cost_skus: missing_cost_skus.count,
      margin: margin
    }
  end

end
