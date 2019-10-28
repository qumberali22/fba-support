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
        order_string += "price - cost - total_fba_fee"
      elsif key == "buy_box_profit"
        order_string += "vendorasins.buyboxprice - cost - total_fba_fee"
      elsif key == "net"
        order_string += "price - cost - vendorasins.totalfbafee"
      elsif key == "stock_days_remaining"
        order_string += "stock_days_remaining_for_#{days_of_sale}_days"
      elsif key.include?("estimated_profit_for")
        day = key.split("_")[-2]
        order_string += "(sales_velocity_for_#{day}_days * #{day} * (vendorasins.buyboxprice - cost - total_fba_fee))"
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
        order_string += "cost * item_quantity #{value.upcase}";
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
                      elsif key == "storagefee"
                        "vendorasins.storagefee"
                      elsif key == "variableclosingfee"
                        "vendorasins.variableclosingfee"
                      elsif key == "commissionpct"
                        "vendorasins.commissionpct"
                      elsif key == "commissiionfee"
                        "vendorasins.commissiionfee"
                      elsif key == "salespermonth"
                        "vendorasins.salespermonth"
                      elsif key == "review"
                        "vendorasins.review"
                      elsif key == "packagequantity"
                        "vendorasins.packagequantity"
                      elsif key == "totaloffers"
                        "vendorasins.totaloffers"
                      elsif key == "fbaoffers"
                        "vendorasins.fbaoffers"
                      elsif key == "fbmoffers"
                        "vendorasins.fbmoffers"
                      elsif key == "salesrank"
                        "vendorasins.salesrank"
                      elsif key == "margin"
                        "(vendorasins.buyboxprice - cost * packcount - vendorasins.totalfbafee) / cost * 100"
                      elsif key == "profit"
                        "(vendorasins.buyboxprice - cost * packcount - vendorasins.totalfbafee)"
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

end
