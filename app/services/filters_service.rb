class FiltersService

  def self.get_order_string sortOptions, days_of_sale = 30
    order_string = ''
    sortOptions.each do |key, value|
      if key == "sales_rank"
        order_string += "vendorasins.salesrank"
      elsif key == "buy_box_price"
        order_string += "vendorasins.buyboxprice"
      elsif key == "lowest_fbm_offer"
        order_string += "vendorasins.lowestfbmoffer"
      elsif key == "lowest_fba_offer"
        order_string += "vendorasins.lowestfbaoffer"
      elsif key == "sale_price_profit"
        order_string += "price - seller_skus.cost - total_fba_fee"
      elsif key == "buy_box_profit"
        order_string += "vendorasins.buyboxprice - seller_skus.cost - total_fba_fee"
      elsif key == "net"
        order_string += "price - seller_skus.cost - vendorasins.fbafee"
      elsif key == "stock_days_remaining"
        order_string += "stock_days_remaining_for_#{days_of_sale}_days"
      elsif key.include?("estimated_profit_for")
        day = key.split("_")[-2]
        order_string += "(sales_velocity_for_#{day}_days * #{day} * (vendorasins.buyboxprice - seller_skus.cost - total_fba_fee))"
      elsif key.include?("days_of_sale")
        order_string += "item_available_in_inventory_for_#{days_of_sale}_days"
      elsif key.include?("sales_velocity_for")
        order_string += "sales_velocity_for_#{days_of_sale}_days"
      elsif key.include?("reorder_quantity")
        order_string += "re_order_amount_for_#{days_of_sale}_days"
      elsif key == "excess_units"
        order_string += "excess_units_for_#{days_of_sale}_days"
      elsif key == "fulfillable_quantity"
        order_string += "final_fullfillable_quantity"
      elsif key == "total_cost"
        order_string += "seller_skus.cost * item_quantity #{value.upcase}";
      elsif  key == "break_even"
        order_string += "(seller_skus.cost * seller_skus.pack_count) + vendorasins.fbafee + vendorasins.storagefee + vendorasins.commissiionfee ";
      else
        order_string += "#{key}"
      end
      order_string = "#{order_string} #{value.upcase} "
    end
    order_string
  end

  def self.get_order_string_for_files sortOptions
    order_string = ''
    sortOptions.each do |key, value|
      order_string += key
      order_string = "#{order_string} #{value.upcase} "
    end
    order_string
  end

  def self.get_order_string_for_entries sortOptions
    order_string = ''
    sortOptions.each do |key, value|
      order_string += key
      order_string = "#{order_string} #{value.upcase} "
    end
    order_string
  end

  def self.get_order_string_for_vendor_items sortOptions
    order_string = ''
    index = 0

    sortOptions.each do |key, value|
      order_string += if key == "buyboxprice"
                        "vendorasins.buyboxprice"
                      elsif key == "fbafee"
                        "vendorasins.fbafee"
                      elsif key == "current_storage_fee"
                        "vendorasins.storagefee"
                      elsif key == "variableclosingfee"
                        "vendorasins.variableclosingfee"
                      elsif key == "commissionpct"
                        "vendorasins.commissionpct"
                      elsif key == "commissiionfee"
                        "vendorasins.commissiionfee"
                      elsif key.include?"salespermonth"
                        "vendorasins.salespermonth"
                      elsif key == "review"
                        "vendorasins.review"
                      elsif key == "packagequantity"
                        "vendorasins.packagequantity"
                      elsif key == "totaloffers"
                        "vendorasins.totaloffers"
                      elsif key.include?("fbaoffers")
                        "vendorasins.fbaoffers"
                      elsif key.include?("fbmoffers")
                        "vendorasins.fbmoffers"
                      elsif key.include?("salesrank")
                        "vendorasins.salesrank"
                      elsif key == "margin"
                        "(vendorasins.buyboxprice - cost * packcount - vendorasins.fbafee) / cost * 100"
                      elsif key == "profit"
                        "(vendorasins.buyboxprice - cost * packcount - vendorasins.fbafee)"
                      elsif key == "sku"
                        "seller_skus.sku"
                      elsif key.include?("referenceoffer")
                        "vendorasins.referenceoffer"
                      elsif key.include?("lowestfbaoffer")
                        "vendorasins.lowestfbaoffer"
                      elsif key.include?("lowestfbmoffer")
                        "vendorasins.lowestfbmoffer"
                      elsif key.include?(".weight")
                        "vendorasins.weight"
                      elsif key.include?(".height")
                        "vendorasins.height"
                      elsif key.include?(".length")
                        "vendorasins.length"
                      elsif key.include?(".width")
                        "vendorasins.width"
                      elsif key == "brand"
                        "vendorasins.brands.name"
                      elsif key.include?("amazonoffer")
                        "vendorasins.amazonoffer"
                      elsif key.include?("isbuyboxfba")
                        "vendorasins.isbuyboxfba"
                      elsif key.include?("packageweight")
                        "vendorasins.packageweight"
                      elsif key.include?("packagelength")
                        "vendorasins.packagelength"
                      elsif key.include?("packagewidth")
                        "vendorasins.packagewidth"
                      elsif key.include?("packageheight")
                        "vendorasins.packageheight"
                      else
                        key
                      end
      index = index + 1
      order_string = " #{order_string} #{value.upcase}"
      order_string += ", " if index < sortOptions.count
    end
    order_string
  end

  def self.get_order_string_for_invoies sortOptions
    order_string = ''
    sortOptions.each do |key, value|
      order_string = "#{key} #{value.upcase} "
    end
    order_string
  end

  FINANCIALS_WITH_SKU_STATS_SQL = <<-SQL.squish
    financials_data.fulfillment_channel AS fulfillment_channel,
    SUM(financials_data.total_income) AS total_income_sum,
    SUM(financials_data.total_quantity) AS total_quantity_sum,
    SUM(financials_data.total_quantity * seller_skus.pack_count * seller_skus.cost) AS total_sale_cost_price
  SQL

  def self.make_aggregate_records_hash(inventories, user, ids=[])
    beginning_of_day = Time.now.beginning_of_day
    end_date = Date.yesterday.end_of_day
    financials = user.financials_data.left_outer_joins(:seller_sku).where('seller_skus.skip_from_calculation = ?', false)
    last_1_day_stats = financials.where(purchase_date_query_string_for_financials(beginning_of_day, DateTime.now)).group(:fulfillment_channel).group('TO_DAYS(financials_data.purchase_date)').select(FINANCIALS_WITH_SKU_STATS_SQL)
    last_7_day_stats = financials.where(purchase_date_query_string_for_financials(beginning_of_day - 7.day, end_date)).group(:fulfillment_channel).group('TO_DAYS(financials_data.purchase_date)').select(FINANCIALS_WITH_SKU_STATS_SQL)
    last_15_day_stats = financials.where(purchase_date_query_string_for_financials(beginning_of_day - 15.day, end_date)).group(:fulfillment_channel).group('TO_DAYS(financials_data.purchase_date)').select(FINANCIALS_WITH_SKU_STATS_SQL)
    last_30_day_stats = financials.where(purchase_date_query_string_for_financials(beginning_of_day - 30.day, end_date)).group(:fulfillment_channel).group('TO_DAYS(financials_data.purchase_date)').select(FINANCIALS_WITH_SKU_STATS_SQL)
    last_60_day_stats = financials.where(purchase_date_query_string_for_financials(beginning_of_day - 60.day, end_date)).group(:fulfillment_channel).group('TO_DAYS(financials_data.purchase_date)').select(FINANCIALS_WITH_SKU_STATS_SQL)
    last_90_day_stats = financials.where(purchase_date_query_string_for_financials(beginning_of_day - 90.day, end_date)).group(:fulfillment_channel).group('TO_DAYS(financials_data.purchase_date)').select(FINANCIALS_WITH_SKU_STATS_SQL)
    last_360_day_stats = financials.where(purchase_date_query_string_for_financials(beginning_of_day - 360.day, end_date)).group(:fulfillment_channel).group('TO_DAYS(financials_data.purchase_date)').select(FINANCIALS_WITH_SKU_STATS_SQL)
    total_sellable_quantity_by_fba = inventories.valid.fulfilled_by_amazon.sum(&:quantity_for_restocking)
    total_sellable_quantity_by_fbm = inventories.valid.fulfilled_by_merchant.sum(&:quantity_for_restocking)
    total_inbound_quantity = inventories.valid.sum(:inbound_quantity)
    inbound_receiving_quantity = inventories.valid.sum(:inbound_receiving_quantity)
    inbound_shipped_quantity = inventories.valid.sum(:inbound_shipped_quantity)
    inbound_working_quantity = inventories.valid.sum(:inbound_working_quantity)

    {
      sales_data: {
        last1daysales: last_1_day_stats.blank? ? 0 : last_1_day_stats.sum { |a| a['total_quantity_sum'].to_i },
        last7daysales: last_7_day_stats.blank? ? 0 : last_7_day_stats.sum { |a| a['total_quantity_sum'].to_i },
        last15daysales: last_15_day_stats.blank? ? 0 : last_15_day_stats.sum { |a| a['total_quantity_sum'].to_i },
        last30daysales: last_30_day_stats.blank? ? 0 : last_30_day_stats.sum { |a| a['total_quantity_sum'].to_i },
        last60daysales: last_60_day_stats.blank? ? 0 : last_60_day_stats.sum { |a| a['total_quantity_sum'].to_i },
        last90daysales: last_90_day_stats.blank? ? 0 : last_90_day_stats.sum { |a| a['total_quantity_sum'].to_i },
        last360daysales: last_360_day_stats.blank? ? 0 : last_360_day_stats.sum { |a| a['total_quantity_sum'].to_i }
      },
      income_data: {
        last1dayincome: last_1_day_stats.blank? ? 0 : last_1_day_stats.sum { |a| a['total_income_sum'].to_f },
        last7dayincome: last_7_day_stats.blank? ? 0 : last_7_day_stats.sum { |a| a['total_income_sum'].to_f },
        last15dayincome: last_15_day_stats.blank? ? 0 : last_15_day_stats.sum { |a| a['total_income_sum'].to_f },
        last30dayincome: last_30_day_stats.blank? ? 0 : last_30_day_stats.sum { |a| a['total_income_sum'].to_f },
        last60dayincome: last_60_day_stats.blank? ? 0 : last_60_day_stats.sum { |a| a['total_income_sum'].to_f },
        last90dayincome: last_90_day_stats.blank? ? 0 : last_90_day_stats.sum { |a| a['total_income_sum'].to_f },
        last360dayincome: last_360_day_stats.blank? ? 0 : last_360_day_stats.sum { |a| a['total_income_sum'].to_f }
      },
      inventory_cost_data: {
        last1daycost: last_1_day_stats.blank? ? 0 : last_1_day_stats.sum { |a| a['total_sale_cost_price'].to_f },
        last7daycost: last_7_day_stats.blank? ? 0 : last_7_day_stats.sum { |a| a['total_sale_cost_price'].to_f },
        last15daycost: last_15_day_stats.blank? ? 0 : last_15_day_stats.sum { |a| a['total_sale_cost_price'].to_f },
        last30daycost: last_30_day_stats.blank? ? 0 : last_30_day_stats.sum { |a| a['total_sale_cost_price'].to_f },
        last60daycost: last_60_day_stats.blank? ? 0 : last_60_day_stats.sum { |a| a['total_sale_cost_price'].to_f },
        last90daycost: last_90_day_stats.blank? ? 0 : last_90_day_stats.sum { |a| a['total_sale_cost_price'].to_f },
        last360daycost: last_360_day_stats.blank? ? 0 : last_360_day_stats.sum { |a| a['total_sale_cost_price'].to_f }
      },
      total_inbound_quantity: total_inbound_quantity,
      inbound_receiving_quantity: inbound_receiving_quantity,
      inbound_shipped_quantity: inbound_shipped_quantity,
      inbound_working_quantity: inbound_working_quantity,
      total_sellable_quantity_by_fba: total_sellable_quantity_by_fba,
      total_sellable_quantity_by_fbm: total_sellable_quantity_by_fbm,

      total_sellable_revenue_by_fba: inventories.valid.fulfilled_by_amazon.sum { |seller_sku| seller_sku.quantity_for_restocking.to_i * seller_sku.price.to_f }.round(2),
      total_sellable_revenue_by_fbm: inventories.valid.fulfilled_by_merchant.sum { |seller_sku| seller_sku.quantity_for_restocking.to_i * seller_sku.price.to_f }.round(2),
      total_inbound_revenue: inventories.valid.sum('seller_skus.inbound_quantity * seller_skus.price').to_f.round(2),
      total_inbound_receiving_revenue: inventories.valid.sum('seller_skus.inbound_receiving_quantity * seller_skus.price').to_f.round(2),
      total_inbound_shipped_revenue: inventories.valid.sum('seller_skus.inbound_shipped_quantity * seller_skus.price').to_f.round(2),
      total_inbound_working_revenue: inventories.valid.sum('seller_skus.inbound_working_quantity * seller_skus.price').to_f.round(2),

      total_sellable_cost_by_fba: inventories.valid.fulfilled_by_amazon.sum{|seller_sku| seller_sku.quantity_for_restocking.to_i * seller_sku.cost.to_f * seller_sku.pack_count.to_i}.round(2),
      total_sellable_cost_by_fbm: inventories.valid.fulfilled_by_merchant.sum{|seller_sku| seller_sku.quantity_for_restocking.to_i * seller_sku.cost.to_f * seller_sku.pack_count.to_i}.round(2),
      total_inbound_cost: inventories.valid.sum('(seller_skus.cost * seller_skus.pack_count) * seller_skus.inbound_quantity').to_f.round(2),
      total_inbound_receiving_cost: inventories.valid.sum('(seller_skus.cost * seller_skus.pack_count) * seller_skus.inbound_receiving_quantity').to_f.round(2),
      total_inbound_shipped_cost: inventories.valid.sum('(seller_skus.cost * seller_skus.pack_count) * seller_skus.inbound_shipped_quantity').to_f.round(2),
      total_inbound_working_cost: inventories.valid.sum('(seller_skus.cost * seller_skus.pack_count) * seller_skus.inbound_working_quantity').to_f.round(2)
    }
  end

  def self.purchase_date_query_string(start_date, end_date)
    "DATE_FORMAT(CONVERT_TZ(mws_orders.purchase_date,'UTC','America/Los_Angeles'), '%Y-%m-%d %H:%i:%S') >= '#{start_date.strftime("%Y-%m-%d")} 00:00:00' AND DATE_FORMAT(CONVERT_TZ(mws_orders.purchase_date,'UTC','America/Los_Angeles'), '%Y-%m-%d %H:%i:%S') <= '#{end_date.strftime("%Y-%m-%d")} 23:59:59'"
  end

  def self.purchase_date_query_string_for_financials(start_date, end_date)
    "financials_data.purchase_date >= '#{start_date.strftime("%Y-%m-%d")} 00:00:00' AND financials_data.purchase_date <= '#{end_date.strftime("%Y-%m-%d")} 23:59:59'"
  end

  def self.purchase_date_query_string_for_events(start_date, end_date)
    "DATE_FORMAT(CONVERT_TZ(financial_events.posted_date,'UTC','America/Los_Angeles'), '%Y-%m-%d %H:%i:%S') >= '#{start_date.strftime("%Y-%m-%d")} 00:00:00' AND DATE_FORMAT(CONVERT_TZ(financial_events.posted_date,'UTC','America/Los_Angeles'), '%Y-%m-%d %H:%i:%S') <= '#{end_date.strftime("%Y-%m-%d")} 23:59:59'"
  end

  def self.generate_query(filters_hash, type = nil)
    search_query = 'true'
    return search_query if filters_hash.blank? || filters_hash[:filters].blank?
    filters_hash[:filters].each do |filter|
      if filter[:operator] && filter[:operator] == '='
        search_query +=  " AND " + equal_query(filter[:field], filter[:value], type)
      elsif filter[:operator] && ([">", "<"].include?filter[:operator])
        search_query +=  " AND " + range_query(filter[:field], filter[:value], type, filter[:operator])
      else
        if type == "storage_invoices" || type == "affiliate_invoices"
          search_query +=  " AND " + like_query_for_invoices(filter[:field], filter[:value], type)
        else
          search_query +=  " AND " + like_query(filter[:field], filter[:value], type)
        end
      end
    end
    search_query
  end

  def self.like_query(column, value, type)
    if column == 'keyword'
      case type
      when 'pending_po_indices'
        str = like_query_for_ppo_indices(value)
      when 'storage_invoices'
        str = like_query_for_invoices(column, value, type)
      when 'vendors'
        str = like_query_for_vendors(column, value, type)
      when 'pos'
        str = like_query_for_pos(column, value, type)
      when 'pending_pos'
        str = like_query_for_pending_pos(column, value, type)
      else
        str = "( fnsku LIKE '%#{value}%') OR ( sku LIKE '%#{value}%') OR ( order_id LIKE '%#{value}%')"
        str += " OR ( tracking_number LIKE '%#{value}%')" if type == "removal_shipment"
        str = "( ( lower(sku) LIKE lower('%#{value}%') ) OR ( lower(asin) LIKE lower('%#{value}%')) OR ( lower(item_name) LIKE lower('%#{value}%')) )" if type == 'location_items'
      end
    else
      "( #{column} LIKE '%#{value}%')"
    end
  end

  def self.like_query_for_invoices(column, value, type)
    if column == 'keyword'
      str = "( name LIKE '%#{value}%')"
      str
    elsif column == 'user_id'
      "( #{column} = '#{value}')"
    elsif column == 'invoice_type'
      "( #{column} = '#{value}')"
    else
      "( #{column} LIKE '%#{value}%')"
    end
  end

  def self.like_query_for_vendors(column, value, type)
    if column == 'keyword'
      str = "( lower(vendoritems.vendorsku) LIKE '%#{value}%')"
      str
    elsif column == 'user_id'
      "( #{column} = '#{value}')"
    else
      "( #{column} LIKE '%#{value}%')"
    end
  end

  def self.like_query_for_pos(column, value, type)
    "(lower(vendorasins.asin) LIKE '%#{value}%' OR lower(vendorasins.upc) LIKE '%#{value}%' OR lower(vendoritems.vendortitle) LIKE '%#{value}%' OR lower(vendoritems.upc) LIKE '%#{value}%')"
  end

  def self.like_query_for_pending_pos(column, value, type)
    "(lower(vendoritems.vendortitle) LIKE '%#{value}%' OR (lower(vendoritems.asin) LIKE '%#{value}%' OR lower(vendoritems.upc) LIKE '%#{value}%' OR lower(vendoritems.pre_defined_sku) LIKE '%#{value}%' OR lower(seller_skus.sku) LIKE '%#{value}%' OR lower(seller_skus.fnsku) LIKE '%#{value}%' OR seller_skus.fnsku LIKE '%#{value}%' OR lower(seller_skus.item_name) LIKE '%#{value}%') OR lower(pending_po_indices.order_id) LIKE '%#{value}%' OR lower(pending_pos.invoice_number) LIKE '%#{value}%' OR lower(pending_po_indices.po_name) LIKE '%#{value}%' OR lower(pending_po_indices.tracking_number) LIKE '%#{value}%' OR lower(pending_po_indices.po_code) LIKE '%#{value}%' OR lower(vendorasins.upc) LIKE '%#{value}%')"
  end

  def self.equal_query(column, value, type)
    if column == 'created_at'
      "( Date(#{type}.#{column}) = '#{Date.strptime(value, "%m-%d-%Y")}')"
    elsif type == 'pending_pos' && ['user_id', 'vendor_id'].include?(column)
      if column == 'vendor_id'
        "( vendors.id = '#{value}')"
      else
        "( vendors.user_id = '#{value}')"
      end
    else
    "( #{type}.#{column} = '#{value}')"
    end
  end

  def self.like_query_for_ppo_indices(value)
    "( po_name LIKE '%#{value}%' OR po_code LIKE '%#{value}%' OR po_name LIKE '%#{value}%' OR users.first_name LIKE '%#{value}%' OR users.last_name LIKE '%#{value}%' OR customer_code LIKE '%#{value}%' OR tracking_number LIKE '%#{value}%' OR order_id LIKE '%#{value}%')"
  end

  def self.remove_special_characters str
    str.to_s.gsub(/[^0-9A-Za-z]/, ' ').first(200)
  end

  def self.get_order_string_for_transport_content sortOptions
    order_string = ''
    sortOptions.each do |key, value|
      if key == "full_name"
        order_string += "users.first_name"
      else
        order_string += "#{key}"
      end
      order_string = "#{order_string} #{value.upcase} "
    end
    order_string
  end

  def self.get_order_string_new( sort_options, model_name=nil)
    if model_name == 'pending_pos'
      sort_string_for_pending_pos(sort_options)
    else
      ""
    end
  end

  def self.sort_string_for_pending_pos sort_options
    order_string = ""
    index = 0
    sort_options.each do |key, value|
      if key == "created_at"
        order_string += "pending_pos.created_at"
      elsif key == "bundle_quantity"
        order_string += "pending_pos.bundle_quantity"
      elsif key == "order_quantity"
        order_string += "pending_pos.order_quantity"
      elsif key == "received_quantity"
        order_string += "pending_pos.received_quantity"
      elsif key == "paid_qty"
        order_string += "pending_pos.paid_qty"
      elsif key == "confirmed_qty"
        order_string += "pending_pos.confirmed_qty"
      elsif key == "cost"
        order_string += "pending_pos.cost"
      elsif key == "order_cost"
        order_string += "(pending_pos.cost * pending_pos.order_quantity)"
      elsif key == "confirmed_cost"
        order_string += "(pending_pos.cost * pending_pos.confirmed_qty)"
      elsif key == "shipped_packs"
        order_string += "(pending_pos.received_quantity / vendoritems.packcount)"
      elsif key == "remained"
        order_string += "(pending_pos.order_quantity - pending_pos.received_quantity)"
      else
        order_string += "#{key}"
      end
      index = index + 1
      order_string = " #{order_string} #{value.upcase}"
      order_string += ", " if index < sort_options.count
    end
    order_string
  end

  def self.range_query(column, value, type, operator)
    value = "'#{value}'" if ["created_at", "updated_at"].include?(column)
    "( #{type}.#{column} #{operator} #{value})"
  end

  def self.storage_fees
    {
      standard: {
        jan_sep: 0.75,
        oct_dec: 2.40
      },
      oversize: {
        jan_sep: 0.48,
        oct_dec: 1.20
      }
    };
  end
end
