class SaleStatsByOrdersService < ApplicationService
  attr_accessor :user, :start_date, :end_date, :exclude_cost

  def initialize(user:, start_date:, end_date:)
    @user       = user
    @start_date = start_date
    @end_date   = end_date
  end

  def call
    return unless user

    stats
  end

  private

  def stats
    orders_data = @user.mws_orders.where(FiltersService.purchase_date_query_string(start_date, end_date))
    aggregate_data_hash(orders_data.valid.where(sales_channel: "Amazon.com").joins(:mws_order_items))
  end

  def aggregate_data_hash(orders_data)
    {
      total_units_sold: orders_data.sum("mws_order_items.quantity").to_i,
      total_sale_amount: orders_data.sum("mws_order_items.item_price").to_f,
      orders_count: orders_data.count
    }
  end

end
