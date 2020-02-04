# frozen_string_literal: true

class InventoryStatsGenerator < ApplicationService
  attr_accessor :user

  SELLER_SKU_STATS_SQL = <<-SQL.squish
    COUNT(*) AS count_all,
    SUM(IF(seller_skus.status = 'Active', 1, 0)) AS active_count,
    SUM(seller_skus.final_fullfillable_quantity) AS fullfillable_quantity_sum,
    SUM(seller_skus.cost) AS cost_sum,
    SUM(IF(vendorasins.amazon_selling = false AND vendorasins.fbaoffers > 0, 1, 0)) AS fba_count,
    SUM(IF(vendorasins.amazon_selling = false AND vendorasins.fbaoffers = 0 AND vendorasins.fbmoffers > 0, 1, 0)) AS fbm_count
  SQL

  def initialize(user:)
    @user = user
  end

  def call
    return unless user

    stats
  end

  private

  def stats
    aggregate_data_hash(user.seller_skus.valid.joins(:vendorasin).select(SELLER_SKU_STATS_SQL).first)
  end

  def aggregate_data_hash(seller_sku_stats)
    {
      inventory_count: seller_sku_stats.count_all.to_i,
      active_inventory_count: seller_sku_stats.active_count.to_i,
      total_sellable_quantity: seller_sku_stats.fullfillable_quantity_sum.to_f,
      total_sellable_cost: (seller_sku_stats.cost_sum.to_f * seller_sku_stats.fullfillable_quantity_sum.to_i).to_f.round(2),
      fba_inventory_count: seller_sku_stats.fba_count.to_i,
      fbm_inventory_count: seller_sku_stats.fbm_count.to_i
    }
  end
end
