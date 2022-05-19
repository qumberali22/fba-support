class AffiliateInvoiceService
  require 'axlsx'
  TOTAL_AMOUNT_FINANCIAL_EVENTS = FinancialEvent::TOTAL_AMOUNT_FINANCIAL_EVENTS.map { |s| "'#{s}'" }.join(', ').freeze
  OTHERS_FINANCIAL_EVENTS = FinancialEvent::OTHERS_FINANCIAL_EVENTS.map { |s| "'#{s}'" }.join(', ').freeze
  FINANCIALS_EVENTS_STATS_SQL = <<-SQL.squish
    amazon_order_id AS amazon_order_id,
    SUM(IF(financial_events.amount_type = 'Principal' AND financial_events.transaction_type <> 'RefundEventList', financial_events.quantity, 0)) AS principal_quantity_sum,
    SUM(IF(financial_events.amount_type = 'Principal' AND financial_events.transaction_type <> 'RefundEventList', financial_events.amount, 0)) AS principal_amount_sum,
    SUM(IF(financial_events.amazon_order_id IS NOT NULL AND financial_events.transaction_type <> 'RefundEventList' AND financial_events.amount_type IN (#{TOTAL_AMOUNT_FINANCIAL_EVENTS}), financial_events.amount, 0)) AS amazon_fee_sum,
    SUM(IF(financial_events.amazon_order_id IS NOT NULL AND financial_events.transaction_type <> 'RefundEventList' AND financial_events.amount_type NOT IN (#{OTHERS_FINANCIAL_EVENTS}), financial_events.amount, 0)) AS amazon_financials_sum,
    SUM(IF(financial_events.amazon_order_id IS NOT NULL AND financial_events.transaction_type <> 'RefundEventList' AND financial_events.amount_type = 'PromotionMetaDataDefinitionValue', financial_events.amount, 0)) AS amazon_promotions_sum
  SQL

  REFUND_FINANCIALS_EVENTS_STATS_SQL = <<-SQL.squish
    amazon_order_id AS amazon_order_id,
    SUM(IF(financial_events.amount_type = 'Principal' AND financial_events.transaction_type = 'RefundEventList', financial_events.quantity, 0)) AS refund_principal_quantity_sum,
    SUM(IF(financial_events.amount_type = 'Principal' AND financial_events.transaction_type = 'RefundEventList', financial_events.amount, 0)) AS refund_principal_amount_sum,
    SUM(IF(financial_events.amazon_order_id IS NOT NULL AND financial_events.transaction_type = 'RefundEventList' AND financial_events.amount_type IN (#{TOTAL_AMOUNT_FINANCIAL_EVENTS}), financial_events.amount, 0)) AS refund_amazon_fee_sum,
    SUM(IF(financial_events.amazon_order_id IS NOT NULL AND financial_events.transaction_type = 'RefundEventList' AND financial_events.amount_type NOT IN (#{OTHERS_FINANCIAL_EVENTS}), financial_events.amount, 0)) AS refund_amazon_financials_sum,
    SUM(IF(financial_events.amazon_order_id IS NOT NULL AND financial_events.transaction_type = 'RefundEventList' AND financial_events.amount_type = 'PromotionMetaDataDefinitionValue', financial_events.amount, 0)) AS refund_amazon_promotions_sum
  SQL

  FINANCIALS_EVENTS_WITHOUT_SKUS_STATS_SQL = <<-SQL.squish
  amazon_order_id AS amazon_order_id,
  SUM(IF(financial_events.amazon_order_id IS NOT NULL AND financial_events.seller_sku_id IS NULL AND financial_events.amount_type IN (#{TOTAL_AMOUNT_FINANCIAL_EVENTS}), financial_events.amount, 0)) AS amazon_fee_sum,
  SUM(IF(financial_events.amazon_order_id IS NOT NULL AND financial_events.seller_sku_id IS NULL AND financial_events.amount_type NOT IN (#{OTHERS_FINANCIAL_EVENTS}), financial_events.amount, 0)) AS amazon_financials_sum,
  SUM(IF(financial_events.amazon_order_id IS NOT NULL AND financial_events.seller_sku_id IS NULL AND financial_events.amount_type = 'PromotionMetaDataDefinitionValue', financial_events.amount, 0)) AS amazon_promotions_sum
  SQL

  AMOUNT_TOTAL_SQL = <<-SQL.squish
  amazon_order_id AS amazon_order_id,
  transaction_type AS transaction_type,
  SUM(IF(financial_events.amazon_order_id IS NULL AND financial_events.seller_sku_id IS NULL, financial_events.amount, 0)) AS total_amount
  SQL


  def create_pdf(month, year, affiliate, sales_data, invoice, invoice_type, sales_support_charges = 0)
    s3_pdf_object = nil
    image_source = "#{Rails.root}/app/assets/images/sales_supports_logo.png"
    affiliate_manager = affiliate.is_affiliate_manager? ? affiliate : affiliate.affiliate_manager
    image_source = affiliate_manager&.pdf_image_url unless affiliate_manager&.pdf_image_url.blank?
    view = ActionView::Base.new('app/views', {},  ActionController::Base.new)
    if invoice_type == "Amazon"
      pdf = WickedPdf.new.pdf_from_string(
        view.render(template: 'invoices/affiliate_invoice.html.erb', page_size: 'Letter',dpi: 'dpi', locals: {affiliate: affiliate, sales_data: sales_data, invoice: invoice, sales_support_charges: sales_support_charges, image_source: image_source})
      )
    else
      pdf = WickedPdf.new.pdf_from_string(
        view.render(template: 'invoices/walmart_affiliate_invoice.html.erb', page_size: 'Letter',dpi: 'dpi', locals: {affiliate: affiliate, sales_data: sales_data, invoice: invoice, image_source: image_source})
      )
    end
    s3_pdf_object = S3_BUCKET.put_object({ key: "#{month}_#{year}_#{affiliate.id}_#{affiliate.email}__#{invoice_type}.pdf", body: pdf, acl: 'public-read'})
    s3_pdf_object
  end

  def create_walmart_csv(month, year, affiliate, combined_data, detailed_data)
    s3_csv_object = nil
    xlsx_package = Axlsx::Package.new
    xlsx_package.use_autowidth = true
    work_book = xlsx_package.workbook
    work_book.styles.fonts.first.name = 'Calibri'

    work_book.add_worksheet(name: "#{affiliate.full_name}") do |sheet|
      sheet.add_row ["Description", "Total"], b: true, sz: 15, a: true
      sheet.add_row ["Total Units", combined_data["total_units_sold"].to_i], b: true, sz: 15, a: true
      sheet.add_row ["Total Units Refunded", combined_data["total_units_refunded"].to_i], b: true, sz: 15, a: true
      sheet.add_row ["Total Sales", combined_data["total_sales"].to_f.round(2)], b: true, sz: 15, a: true
      sheet.add_row ["Total Cost", (combined_data["total_sale_costs"].to_f * -1).round(2)], b: true, sz: 15, a: true
      sheet.add_row ["Total Fees", (combined_data["total_amazon_fees"].to_f * -1).round(2)], b: true, sz: 15, a: true
      sheet.add_row ["2-Step Shipping Fee", (combined_data["total_shipping_fee"].to_f * -1).round(2)], b: true, sz: 15, a: true
      sheet.add_row ["Packaging Fee", (combined_data["total_packaging_fee"].to_f * -1).round(2)], b: true, sz: 15, a: true
      sheet.add_row ["Profit", combined_data["total_net_profit"].to_f.round(2)], b: true, sz: 15, a: true
      sheet.add_row ["Sales Support", (combined_data["total_net_profit"].to_f * (affiliate.profit_percentage * 0.01)).round(2)], b: true, sz: 15, a: true
      sheet.add_row ["", "", "", ""]

      headers = ["Order Id", "Order Type", "Sku", "Channel", "Sales Units", "Sales Amount", "Product Cost", "Fees", "Shipping Fee", "Packaging Fee", "Profit", "30\% profit"]
      sheet.add_row headers, b: true, sz: 15, a: true
      detailed_data.each do |order|
        sheet.add_row [order["orderId"], order["orderType"], order["sku"], order["channel"], order["saleUnit"], order["saleAmount"].to_f, (order["productCost"].to_f * -1), (order["taxes"].to_f * -1), (order["shippingFee"].to_f * -1), (order["packagingFee"].to_f * -1), order["netProfit"].to_f.round(3), (order["netProfit"].to_f * affiliate.profit_percentage * 0.01).round(3)] if order['orderType'] == 'Order'
        sheet.add_row [order["orderId"], order["orderType"], order["sku"], order["channel"], order["saleUnit"], (order["saleAmount"].to_f * -1), order["productCost"].to_f, order["taxes"].to_f, order["shippingFee"].to_f, order["packagingFee"].to_f, order["netProfit"].to_f.round(3), (order["netProfit"].to_f * affiliate.profit_percentage * 0.01).round(3)] if order['orderType'] == 'Refund'
      end
    end
    s3_csv_object = S3_BUCKET.put_object({ key: "#{month}_#{year}_#{affiliate.id}_#{affiliate.email}__Walmart.xlsx", body: xlsx_package.to_stream.read.force_encoding('utf-8'), acl: 'public-read'})
    s3_csv_object
  end

  def create_csv(date, month, year, affiliate)
    start_date = date.beginning_of_month
    end_date = date.end_of_month
    s3_csv_object = nil
    FileUtils::mkdir_p 'public/affiliate_data/csvs' unless File.directory?('public/affiliate_data/csvs')
    save_path = Rails.root.join("public/affiliate_data/csvs","#{month}_#{year}_#{affiliate.id}_#{affiliate.email}__Amazon.xlsx")
    xlsx_package = Axlsx::Package.new
    xlsx_package.use_autowidth = true
    work_book = xlsx_package.workbook
    work_book.styles.fonts.first.name = 'Calibri'

    sheet_1 = work_book.add_worksheet(name: "#{affiliate.full_name}")
    sheet_2 = work_book.add_worksheet(name: "Charges")

    # Sheet 2
    @query = FiltersService.purchase_date_query_string_for_events(start_date, end_date)
    sheet_2.add_row ["Charge Type", "Amount", "Sku", "Units", "Description", "Date", "Original Cost", "Profit"], b: true, sz: 15, a: true
    transaction_charges = []
    # Financial Events in which Order id does not exist but SellerSku exist
    financial_events_without_order_with_sku = affiliate.financial_events.where(amazon_order_id: nil).where.not(seller_sku_id: nil).where(@query)
    financial_events_without_order_with_sku.where(transaction_type: "AdjustmentEventList").each do |event|
      cost = event.quantity.to_i * event.seller_sku&.pack_cost
      cost = cost * -1 if event.amount.to_f < 0
      transaction_charges << {transaction_type: transaction_type(event.transaction_type), amount: event.amount.to_f, sku: event.seller_sku&.sku, units: event.quantity, description: event.seller_sku&.item_description.to_s, date: event.posted_date&.strftime("%Y/%m/%d"), original_cost: event.seller_sku&.cost, profit: event.amount.to_f - cost, fulfillment_channel: fulfillment_channel(event.seller_sku&.fulfillment_channel)}
    end
    financial_events_without_order_with_sku.where.not(transaction_type: "AdjustmentEventList").each do |event|
      transaction_charges << {transaction_type: transaction_type(event.transaction_type), amount: event.amount.to_f, profit: event.amount.to_f, sku: event.seller_sku&.sku, fulfillment_channel: fulfillment_channel(event.seller_sku&.fulfillment_channel)}
    end

    affiliate.financial_events.where(amazon_order_id: nil, seller_sku_id: nil).where(@query).group(:transaction_type).select(AMOUNT_TOTAL_SQL).each do |e|
      transaction_charges << {transaction_type: transaction_type(e[:transaction_type]), amount: e[:total_amount].to_f, profit: e[:total_amount].to_f, fulfillment_channel: "FBA"}
    end
    # Financial Events in which both exist
    transaction_charges.each do |t_charge|
      sheet_2.add_row [t_charge[:transaction_type], t_charge[:amount].to_f.round(2), t_charge[:sku], t_charge[:units], t_charge[:description], t_charge[:date], t_charge[:original_cost], t_charge[:profit]]
    end
    transaction_charges_by_amazon = transaction_charges.select{|charge| charge[:fulfillment_channel] == "FBA"}.sum{|c| c[:profit]}.round(2)
    transaction_charges_by_merchant = transaction_charges.select{|charge| charge[:fulfillment_channel] == "FBM"}.sum{|c| c[:profit]}.round(2)

    #Sheet 1
    total_stats = []
    total_stats_fulfilled_by_amazon = []
    total_stats_fulfilled_by_merchant = []
    user_skus = orders_data(affiliate, start_date, end_date)
    pallet_charges = PreparationCharge.where(charge_type: "Pallets").joins(shipment_invoice: {inbound_shipment: :user}).where('users.id = ? AND shipment_invoices.approval_date between ? AND ?', affiliate.id, start_date, end_date).sum("preparation_charges.units * preparation_charges.unit_price")
    shipping_handling_charges = ShipmentInvoice.joins(inbound_shipment: :user).where('users.id = ? AND shipment_invoices.approval_date between ? AND ?', affiliate.id, start_date, end_date).sum(:shipping_handling_fee)
    total_stats = user_skus.sum{|a| a[:orders].map{|b| [b[:sales_amount].to_f, b[:total_pack_cost].to_f, b[:amazon_fee_total].to_f, b[:amazon_finalcials_total].to_f, b[:amazon_promotions_total].to_f, b[:sales_price_profit].to_f, b[:prep_fee].to_f, b[:beta_prep_fee].to_f, b[:beta_sales_price_profit].to_f ]} }.transpose.map {|x| x.reduce(:+)} if user_skus.present?
    user_skus_by_amazon = user_skus.select {|sku| sku[:fulfillment_channel] == 'FBA'}
    total_stats_fulfilled_by_amazon = user_skus_by_amazon.sum{|a| a[:orders].map{|b| [b[:amazon_fee_total].to_f, b[:amazon_finalcials_total].to_f, b[:amazon_promotions_total].to_f, b[:sales_price_profit].to_f, b[:prep_fee].to_f, b[:beta_prep_fee].to_f, b[:beta_sales_price_profit].to_f ]} }.transpose.map {|x| x.reduce(:+)} if user_skus_by_amazon.present?
    user_skus_by_merchant = user_skus.select {|sku| sku[:fulfillment_channel] == 'FBM'}
    total_stats_fulfilled_by_merchant = user_skus_by_merchant.sum{|a| a[:orders].map{|b| [b[:amazon_fee_total].to_f, b[:amazon_finalcials_total].to_f, b[:amazon_promotions_total].to_f, b[:sales_price_profit].to_f, b[:prep_fee].to_f, b[:beta_prep_fee].to_f, b[:beta_sales_price_profit].to_f ]} }.transpose.map {|x| x.reduce(:+)} if user_skus_by_merchant.present?

    total_sales_by_merchant = user_skus_by_merchant.map{|sku| sku[:orders]}.flatten.select {|order| order[:order_type] == "Order"}.sum{|order| order[:sales_amount].to_f}
    total_refunded_sales_by_merchant = user_skus_by_merchant.map{|sku| sku[:orders]}.flatten.select {|order| order[:order_type] == "Refund"}.sum{|order| order[:sales_amount].to_f}
    total_product_cost_by_merchant = user_skus_by_merchant.map{|sku| sku[:orders]}.flatten.select {|order| order[:order_type] == "Order"}.sum{|order| order[:total_pack_cost].to_f}
    total_refunded_product_cost_by_merchant = user_skus_by_merchant.map{|sku| sku[:orders]}.flatten.select {|order| order[:order_type] == "Refund"}.sum{|order| order[:total_pack_cost].to_f}
    total_sales_by_amazon = user_skus_by_amazon.map{|sku| sku[:orders]}.flatten.select {|order| order[:order_type] == "Order"}.sum{|order| order[:sales_amount].to_f}
    total_refunded_sales_by_amazon = user_skus_by_amazon.map{|sku| sku[:orders]}.flatten.select {|order| order[:order_type] == "Refund"}.sum{|order| order[:sales_amount].to_f}
    total_product_cost_by_amazon = user_skus_by_amazon.map{|sku| sku[:orders]}.flatten.select {|order| order[:order_type] == "Order"}.sum{|order| order[:total_pack_cost].to_f}
    total_refunded_product_cost_by_amazon = user_skus_by_amazon.map{|sku| sku[:orders]}.flatten.select {|order| order[:order_type] == "Refund"}.sum{|order| order[:total_pack_cost].to_f}

    amazon_financial_total_without_sku_by_amazon = user_skus_by_amazon.map{|sku| sku[:orders]}.flatten.select{|order| order[:order_type] == "Service Charges"}.sum{|order| order[:amazon_finalcials_total].to_f}.round(2)
    amazon_financial_total_without_sku_by_merchant = user_skus_by_merchant.map{|sku| sku[:orders]}.flatten.select{|order| order[:order_type] == "Service Charges"}.sum{|order| order[:amazon_finalcials_total].to_f}.round(2)

    sheet_1.add_row ["Description", "FBM", "FBA"], b: true, sz: 15, a: true
    sheet_1.add_row ["Total Sales", total_sales_by_merchant.round(2), total_sales_by_amazon.round(2)], b: true, sz: 15, a: true
    sheet_1.add_row ["Total Refunded Sales", total_refunded_sales_by_merchant.round(2), total_refunded_sales_by_amazon.round(2)], b: true, sz: 15, a: true
    sheet_1.add_row ["Product Cost", (total_product_cost_by_merchant * -1).round(2), (total_product_cost_by_amazon * -1).round(2)], b: true, sz: 15, a: true
    sheet_1.add_row ["Total Refunded Cost", total_refunded_product_cost_by_merchant.round(2), total_refunded_product_cost_by_amazon.round(2)], b: true, sz: 15, a: true
    sheet_1.add_row ["Total Amazon Fees", (total_stats_fulfilled_by_merchant[0].to_f + total_stats_fulfilled_by_merchant[1].to_f + total_stats_fulfilled_by_merchant[2].to_f).round(2), (total_stats_fulfilled_by_amazon[0].to_f + total_stats_fulfilled_by_amazon[1].to_f + total_stats_fulfilled_by_amazon[2].to_f).round(2) ], b: true, sz: 15, a: true
    sheet_1.add_row ["Shipping Fee", 0.0, ((pallet_charges + shipping_handling_charges) * -1).round(2)], b: true, sz: 15, a: true
    sheet_1.add_row ["Prep and Pack Fee", 0.0, (total_stats[7].to_f * -1).round(2)], b: true, sz: 15, a: true
    sheet_1.add_row ["Other Account Charges", transaction_charges_by_merchant, transaction_charges_by_amazon], b: true, sz: 15, a: true
    sheet_1.add_row ["Total Profit", (total_stats_fulfilled_by_merchant[6].to_f + transaction_charges_by_merchant + amazon_financial_total_without_sku_by_merchant).round(2), (total_stats_fulfilled_by_amazon[6].to_f + transaction_charges_by_amazon + amazon_financial_total_without_sku_by_amazon - (pallet_charges.to_f + shipping_handling_charges.to_f)).round(2)], b: true, sz: 15, a: true
    sheet_1.add_row ["Sales Support", (((total_stats_fulfilled_by_merchant[6].to_f + transaction_charges_by_merchant + amazon_financial_total_without_sku_by_merchant) * (affiliate.profit_percentage * 0.01)).round(2)), ((total_stats_fulfilled_by_amazon[6].to_f + transaction_charges_by_amazon + amazon_financial_total_without_sku_by_amazon - (pallet_charges.to_f + shipping_handling_charges.to_f)) * (affiliate.profit_percentage * 0.01)).round(2) ], b: true, sz: 15, a: true
    sheet_1.add_row ["", "", "", ""]

    headers = ["Order Id", "Order Type", "Sku", "Channel", "Sales Units", "Sales Amount", "Product Cost", "Amazon Financials Total", "Amazon Promotions Total", "Amazon Fee Total", "Prep and Pack Fee", "Profit", "30\% profit"]
    header_row = sheet_1.add_row headers, b: true, sz: 15, a: true

    user_skus.each do |skue|
      skue[:orders].each do |order|
        t_pack_cost = order[:total_pack_cost].to_f.zero? ? 0 : order[:order_type] == "Order" ? -order[:total_pack_cost].to_f : order[:total_pack_cost].to_f
        prep_and_pack_fee = order[:beta_prep_fee].to_f.zero? ? 0 : -order[:beta_prep_fee].to_f
        sheet_1.add_row [order[:amazon_order_id], order[:order_type], skue[:sku], skue[:fulfillment_channel], order[:sales_units], order[:sales_amount].to_f, t_pack_cost, order[:amazon_finalcials_total].to_f, order[:amazon_promotions_total].to_f, order[:amazon_fee_total].to_f, prep_and_pack_fee, order[:beta_sales_price_profit].to_f.round(3), (order[:beta_sales_price_profit].to_f * affiliate.profit_percentage * 0.01).round(3)]
      end
    end

    File.write(save_path, xlsx_package.to_stream.read.force_encoding('utf-8'))
    s3_csv_object = S3_BUCKET.put_object({ key: "#{month}_#{year}_#{affiliate.id}_#{affiliate.email}__Amazon.xlsx", body: open(save_path, 'rb'), acl: 'public-read'})
    s3_csv_object
  end

  def upload_zip(month, year, manager)
    affiliate_path = Rails.root.to_s + "/public/affiliate_data"
    unless (Dir[affiliate_path + "/pdfs/*" ].empty? && Dir[affiliate_path + "/csvs/*" ].empty?)
      affiliate_archive = "#{month}_#{year}_manager_#{manager.id}.zip"
      `rm "#{affiliate_archive}"`
      `cd "#{affiliate_path}"; zip -r "#{affiliate_archive}" .`
      s3_pdfs_object = S3_BUCKET.put_object({ key: "#{month}_#{year}_manager_#{manager.id}_pdfs.zip", body: open(affiliate_path + '/' + affiliate_archive, 'rb'), acl: 'public-read'})
      `rm -fr public/affiliate_data`
    end
  end

  def orders_data(affiliate, start_date, end_date)
    affiliate_skus = affiliate.seller_skus.where(skip_from_calculation: false).includes(:inventory_histories, user: :role, vendorasin: :asin_sellers, recent_vendor: [:warehouse_vendor, user: :role], vendoritems: :vendor).joins(:financial_events).where("financial_events.amazon_order_id IS NOT NULL").where(@query).uniq
    skus = []
    affiliate_skus.each do |seller_sku|
      channel = fulfillment_channel(seller_sku.fulfillment_channel)
      sku_data = {sku: seller_sku.sku, fulfillment_channel: channel, orders: []}
      financial_events = seller_sku.financial_events.with_orders.where(@query).order("posted_date DESC")
      work_orders_quantity = OutboundShipment.where.not(shipment_id: nil).joins(vendoritem: :seller_sku).where("seller_skus.sku = ? AND outbound_shipments.created_at > ?", seller_sku.sku, financial_events.last.posted_date - 1.month).sum(:case_qty)
      beta_work_orders_quantity = OutboundShipment.where.not(shipment_id: nil).joins(vendoritem: :seller_sku).where("seller_skus.sku = ?", seller_sku.sku).sum(:case_qty)
      # next unless work_orders_quantity > 0
      financial_events.where(transaction_type: "ShipmentEventList").group(:amazon_order_id).select(FINANCIALS_EVENTS_STATS_SQL).each do |e|
        sku_data[:orders] << calculate_order(affiliate, start_date, end_date, seller_sku, "Order", e[:principal_quantity_sum].to_i, e[:amazon_order_id], e[:principal_amount_sum].to_f, e[:amazon_fee_sum].to_f, e[:amazon_promotions_sum].to_f, e[:amazon_financials_sum].to_f, work_orders_quantity, beta_work_orders_quantity)
      end

      financial_events.where(transaction_type: "RefundEventList").group(:amazon_order_id).select(REFUND_FINANCIALS_EVENTS_STATS_SQL).each do |e|
        sku_data[:orders] << calculate_order(affiliate, start_date, end_date, seller_sku, "Refund", e[:refund_principal_quantity_sum].to_i, e[:amazon_order_id], e[:refund_principal_amount_sum].to_f, e[:refund_amazon_fee_sum].to_f, e[:refund_amazon_promotions_sum].to_f, e[:refund_amazon_financials_sum].to_f, work_orders_quantity, beta_work_orders_quantity)
      end
      skus << sku_data
    end

    # Financial Events in which Order Id exist but Seller Sku does not exist
    financial_events_without_skus = FinancialEvent.where.not(amazon_order_id: nil).where(seller_sku_id: nil, user_id: affiliate.id).where(@query)
    financial_events_without_skus.group(:amazon_order_id).select(FINANCIALS_EVENTS_WITHOUT_SKUS_STATS_SQL).each do |e|
      channel = MwsOrder.where(user_id: affiliate.id, amazon_order_id: e[:amazon_order_id])&.last&.fulfillment_channel
      amazon_finalcials_total = e[:amazon_fee_sum].to_f + e[:amazon_financials_sum].to_f + e[:amazon_promotions_sum].to_f
      sku_data = {sku: nil, fulfillment_channel: fulfillment_channel(channel), orders: []}
      sku_data[:orders] << {amazon_order_id: e[:amazon_order_id], order_type: "Service Charges", amazon_finalcials_total: amazon_finalcials_total.round(2)}
      skus << sku_data
    end
    skus
  end

  def calculate_order(affiliate, start_date, end_date, seller_sku, order_type, principal_quantity_sum, amazon_order_id, principal_amount_sum, amazon_fee_sum, amazon_promotions_sum, amazon_financials_sum, work_orders_quantity, beta_work_orders_quantity)
    total_pack_cost = 0
    if seller_sku.fulfillment_channel != "AMAZON_NA"
      retailer_purchase_cost = MwsOrderItem.joins(:mws_order).where(sku: seller_sku.sku).where(mws_orders: {amazon_order_id: amazon_order_id, user_id: affiliate.id})&.last&.retailer_purchase_cost.to_f
      total_pack_cost = (seller_sku.pack_count * retailer_purchase_cost) * principal_quantity_sum
    else
      total_pack_cost = (seller_sku.pack_cost * principal_quantity_sum)
    end
    t_pack_cost = if order_type == "Refund"
                    total_pack_cost * - 1
                  else
                    total_pack_cost
                  end
    prep_fee, work_orders_quantity = order_prep_fee(principal_quantity_sum, work_orders_quantity, seller_sku.prep_fee, order_type)
    beta_prep_fee, beta_work_orders_quantity = order_prep_fee(principal_quantity_sum, beta_work_orders_quantity, seller_sku.prep_fee, order_type)
    prep_fee, beta_prep_fee = [0, 0] if seller_sku.fulfillment_channel != "AMAZON_NA"
    sales_price_profit = (principal_amount_sum - t_pack_cost + amazon_fee_sum + amazon_promotions_sum + amazon_financials_sum - prep_fee)
    beta_sales_price_profit = (principal_amount_sum - t_pack_cost + amazon_fee_sum + amazon_promotions_sum + amazon_financials_sum - beta_prep_fee)
    { amazon_order_id: amazon_order_id, order_type: order_type,
      sales_units: principal_quantity_sum, sales_amount: principal_amount_sum.round(2),
      total_pack_cost: total_pack_cost.to_f.round(2), sales_price_profit: sales_price_profit.to_f.round(2),
      amazon_finalcials_total: amazon_financials_sum.round(2), amazon_promotions_total: amazon_promotions_sum.round(2),
      amazon_fee_total: amazon_fee_sum.round(2), prep_fee: prep_fee, beta_prep_fee: beta_prep_fee,
      beta_sales_price_profit: beta_sales_price_profit, work_orders_quantity: work_orders_quantity
    }
  end

  def fulfillment_channel(channel)
    return "FBA" if channel == "AMAZON_NA" || channel == "Amazon"

    return "FBM" if channel != "AMAZON_NA" || channel == "Merchant"
  end

  def transaction_type(type)
    if type == "AdjustmentEventList"
      type = "Adjusment Charges"
    elsif type == "CouponPaymentEventList"
      type = "Coupon Charges"
    elsif type == "ProductAdsPaymentEventList"
      type = "Advertisement Charges"
    elsif type == "SellerReviewEnrollmentPaymentEventList"
      type = "Enrollment Charges"
    elsif type == "ServiceFeeEventList"
      type = "Service Charges"
    end
    type
  end

  def order_prep_fee(amz_order_quantity, work_orders_quantity, sku_prep_fee, order_type)
    order_prep_fee = 0
    if work_orders_quantity >= amz_order_quantity
      order_prep_fee = amz_order_quantity * sku_prep_fee
    elsif work_orders_quantity > 0 && amz_order_quantity > 0
      order_prep_fee = work_orders_quantity * sku_prep_fee
    end
    work_orders_quantity -= amz_order_quantity
    order_prep_fee = order_prep_fee * -1 if order_type == "Refund"
    [order_prep_fee, work_orders_quantity]
  end
end
