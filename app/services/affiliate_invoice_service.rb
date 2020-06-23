class AffiliateInvoiceService
  require 'axlsx'
  TOTAL_AMOUNT_FINANCIAL_EVENTS = FinancialEvent::TOTAL_AMOUNT_FINANCIAL_EVENTS.map { |s| "'#{s}'" }.join(', ').freeze
  OTHERS_FINANCIAL_EVENTS = FinancialEvent::OTHERS_FINANCIAL_EVENTS.map { |s| "'#{s}'" }.join(', ').freeze
  FINANCIALS_EVENTS_STATS_SQL = <<-SQL.squish
    financial_events.seller_sku_id AS seller_sku_id, amazon_order_id AS amazon_order_id,
    SUM(IF(financial_events.amount_type = 'Principal' AND financial_events.transaction_type <> 'RefundEventList', financial_events.quantity, 0)) AS principal_quantity_sum,
    SUM(IF(financial_events.amount_type = 'Principal' AND financial_events.transaction_type <> 'RefundEventList', financial_events.amount, 0)) AS principal_amount_sum,
    SUM(IF(financial_events.amount_type = 'Principal' AND financial_events.transaction_type = 'RefundEventList', financial_events.quantity, 0)) AS total_refund_units_sum,
    SUM(IF(financial_events.amount_type = 'Principal' AND financial_events.transaction_type = 'RefundEventList', financial_events.amount, 0)) AS total_refund_sale_sum,
    SUM(IF(financial_events.amazon_order_id IS NOT NULL AND financial_events.transaction_type <> 'RefundEventList' AND financial_events.amount_type IN (#{TOTAL_AMOUNT_FINANCIAL_EVENTS}), financial_events.amount, 0)) AS amazon_fee_sum,
    SUM(IF(financial_events.amazon_order_id IS NOT NULL AND financial_events.transaction_type = 'RefundEventList' AND financial_events.amount_type IN (#{TOTAL_AMOUNT_FINANCIAL_EVENTS}), financial_events.amount, 0)) AS refund_amazon_fee_sum,
    SUM(IF(financial_events.amazon_order_id IS NOT NULL AND financial_events.transaction_type <> 'RefundEventList' AND financial_events.amount_type NOT IN (#{OTHERS_FINANCIAL_EVENTS}), financial_events.amount, 0)) AS amazon_financials_sum,
    SUM(IF(financial_events.amazon_order_id IS NOT NULL AND financial_events.transaction_type = 'RefundEventList' AND financial_events.amount_type NOT IN (#{OTHERS_FINANCIAL_EVENTS}), financial_events.amount, 0)) AS refund_amazon_financials_sum,
    SUM(IF(financial_events.amazon_order_id IS NOT NULL AND financial_events.transaction_type <> 'RefundEventList' AND financial_events.amount_type = 'PromotionMetaDataDefinitionValue', financial_events.amount, 0)) AS amazon_promotions_sum,
    SUM(IF(financial_events.amazon_order_id IS NOT NULL AND financial_events.transaction_type = 'RefundEventList' AND financial_events.amount_type = 'PromotionMetaDataDefinitionValue', financial_events.amount, 0)) AS refund_amazon_promotions_sum
  SQL
  def create_pdf(month, year, affiliate, sales_data, invoice, sales_support_charges)
    s3_pdf_object = nil
    view = ActionView::Base.new('app/views', {},  ActionController::Base.new)
    FileUtils::mkdir_p "public/affiliate_data/pdfs" unless File.directory?('public/affiliate_data/pdfs')
    pdf = WickedPdf.new.pdf_from_string(
      view.render(template: 'invoices/affiliate_invoice.html.erb', page_size: 'Letter',dpi: 'dpi', locals: {affiliate: affiliate, sales_data: sales_data, invoice: invoice, sales_support_charges: sales_support_charges})
      )
    save_path = Rails.root.join('public/affiliate_data/pdfs',"#{month}_#{year}_#{affiliate.id}_#{affiliate.email}.pdf")
    File.open(save_path, 'wb') do |file|
      file << pdf
      s3_pdf_object = S3_BUCKET.put_object({ key: "#{month}_#{year}_#{affiliate.id}_#{affiliate.email}.pdf", body: open(file, 'rb'), acl: 'public-read'})
    end
    s3_pdf_object
  end
  def create_csv(date, month, year, affiliate)
    start_date = date.beginning_of_month
    end_date = date.end_of_month
    s3_csv_object = nil
    FileUtils::mkdir_p 'public/affiliate_data/csvs' unless File.directory?('public/affiliate_data/csvs')
    save_path = Rails.root.join("public/affiliate_data/csvs","#{month}_#{year}_#{affiliate.id}_#{affiliate.email}.xlsx")
    xlsx_package = Axlsx::Package.new
    xlsx_package.use_autowidth = true
    work_book = xlsx_package.workbook
    work_book.add_worksheet(name: "#{affiliate.full_name}") do |sheet|
      total_stats = []
      work_book.styles.fonts.first.name = 'Calibri'
      user_skus = skus_data(affiliate, start_date, end_date)
      pallet_charges = PreparationCharge.where(charge_type: "Pallets").joins(shipment_invoice: {inbound_shipment: :user}).where('users.id = ? AND inbound_shipments.created_at between ? AND ?', affiliate.id, start_date, end_date).sum("preparation_charges.units * preparation_charges.unit_price")
      shipping_handling_charges = ShipmentInvoice.joins(inbound_shipment: :user).where('users.id = ? AND inbound_shipments.created_at between ? AND ?', affiliate.id, start_date, end_date).sum(:shipping_handling_fee)
      total_stats = user_skus.sum{|a| a[:orders].map{|b| [b[:sales_amount], b[:total_pack_cost], b[:amazon_fee_total], b[:amazon_finalcials_total], b[:amazon_promotions_total], b[:sales_price_profit], b[:prep_fee], b[:beta_prep_fee].to_f, b[:beta_sales_price_profit].to_f ]} }.transpose.map {|x| x.reduce(:+)} if user_skus.present?
      sheet.add_row ["Total Sales", total_stats[0].to_f], b: true, sz: 15, a: true
      sheet.add_row ["Product Cost", (total_stats[1].to_f  * -1)], b: true, sz: 15, a: true
      sheet.add_row ["Total Amazon Fee", total_stats[2].to_f + total_stats[3].to_f + total_stats[4].to_f ], b: true, sz: 15, a: true
      sheet.add_row ["Shipping Fee", (pallet_charges + shipping_handling_charges) * -1], b: true, sz: 15, a: true
      sheet.add_row ["Prep and Pack Fee", (total_stats[7].to_f * -1)], b: true, sz: 15, a: true
      sheet.add_row ["Total Profit", (total_stats[8].to_f - (pallet_charges.to_f + shipping_handling_charges.to_f))], b: true, sz: 15, a: true
      sheet.add_row ["Valiant Share", (total_stats[8].to_f - (pallet_charges.to_f + shipping_handling_charges.to_f)) * 0.3], b: true, sz: 15, a: true
      sheet.add_row ["", "", "", ""]
      headers = ["Order Id", "Sales Units", "Refund Units", "Sales Amount", "Refund Sales Amount", "Product Cost", "Refund Product Cost", "Amazon Financials Total", "Refund Amazon Financials Total", "Amazon Promotions Total", "Refund Amazon Promotions Total", "Amazon Fee Total", "Refund Amazon Fee Total", "Prep and Pack Fee", "Profit", "30\% profit"]
      header_row = sheet.add_row headers, b: true, sz: 15, a: true
      user_skus.each do |skue|
        sheet.add_row [skue[:sku], '', '', '', '', '', '', '', '']
        skue[:orders].each do |order|
          sheet.add_row [order[:amazon_order_id], order[:sales_units], order[:refund_units], order[:sales_amount], order[:refund_sales_amount], order[:total_pack_cost], order[:total_refund_pack_cost], order[:amazon_finalcials_total], order[:refund_amazon_finalcials_total], order[:amazon_promotions_total], order[:refund_amazon_promotions_total], order[:amazon_fee_total], order[:refund_amazon_fee_total], order[:beta_prep_fee], order[:beta_sales_price_profit], order[:beta_sales_price_profit].to_f * 0.3]
        end
      end
    end
    File.write(save_path, xlsx_package.to_stream.read)
    s3_csv_object = S3_BUCKET.put_object({ key: "#{month}_#{year}_#{affiliate.id}_#{affiliate.email}.xlsx", body: open(save_path, 'rb'), acl: 'public-read'})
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
  def skus_data(affiliate, start_date, end_date)
    query = FiltersService.purchase_date_query_string_for_events(start_date, end_date)
    affiliate_skus = affiliate.seller_skus.where(skip_from_calculation: false).includes(:inventory_histories, user: :role, vendorasin: :asin_sellers, recent_vendor: [:warehouse_vendor, user: :role], vendoritems: :vendor).joins(:financial_events).where("financial_events.amazon_order_id IS NOT NULL").where(query).uniq
    skus = []
    affiliate_skus.each do |seller_sku|
      sku_data = {sku: seller_sku.sku, orders: []}
      financial_events = seller_sku.financial_events.with_orders.where(query).order("posted_date DESC")
      work_orders_quantity = OutboundShipment.where.not(shipment_id: nil).joins(vendoritem: :seller_sku).where("seller_skus.sku = ? AND outbound_shipments.created_at > ?", seller_sku.sku, (financial_events.last&.posted_date || Date.current) - 1.month).sum(:case_qty)
      beta_work_orders_quantity = OutboundShipment.where.not(shipment_id: nil).joins(vendoritem: :seller_sku).where("seller_skus.sku = ?", seller_sku.sku).sum(:case_qty)
      # next unless work_orders_quantity > 0
      financial_events.group(:amazon_order_id).select(FINANCIALS_EVENTS_STATS_SQL).each do |e|
        total_pack_cost = (seller_sku.pack_cost * e[:principal_quantity_sum].to_i)
        total_refund_pack_cost = (seller_sku.pack_cost * e[:total_refund_units_sum].to_i)
        prep_fee, work_orders_quantity = order_prep_fee(e[:principal_quantity_sum].to_i, work_orders_quantity, seller_sku.prep_fee)
        beta_prep_fee, beta_work_orders_quantity = order_prep_fee(e[:principal_quantity_sum].to_i, beta_work_orders_quantity, seller_sku.prep_fee)
        sales_price_profit = (e[:principal_amount_sum].to_f + e[:total_refund_sale_sum]) - total_pack_cost + total_refund_pack_cost + (e[:amazon_fee_sum].to_f + e[:refund_amazon_fee_sum]) + (e[:amazon_promotions_sum].to_f + e[:refund_amazon_promotions_sum].to_f) + (e[:amazon_financials_sum].to_f + e[:refund_amazon_financials_sum].to_f) - prep_fee
        beta_sales_price_profit = (e[:principal_amount_sum].to_f + e[:total_refund_sale_sum]) - total_pack_cost + total_refund_pack_cost + (e[:amazon_fee_sum].to_f + e[:refund_amazon_fee_sum]) + (e[:amazon_promotions_sum].to_f + e[:refund_amazon_promotions_sum].to_f) + (e[:amazon_financials_sum].to_f + e[:refund_amazon_financials_sum].to_f) - beta_prep_fee
        sku_data[:orders] << {amazon_order_id: e[:amazon_order_id], sales_units: e[:principal_quantity_sum].to_i, refund_units: e[:total_refund_units_sum].to_i, sales_amount: e[:principal_amount_sum].to_f.round(2), refund_sales_amount: e[:total_refund_sale_sum], total_pack_cost: total_pack_cost.to_f.round(2), total_refund_pack_cost: total_refund_pack_cost.to_f.round(2), sales_price_profit: sales_price_profit.to_f.round(2), amazon_finalcials_total: e[:amazon_financials_sum].to_f.round(2), refund_amazon_finalcials_total: e[:refund_amazon_financials_sum], amazon_promotions_total: e[:amazon_promotions_sum].to_f.round(2), refund_amazon_promotions_total: e[:refund_amazon_promotions_sum].to_f.round(2), amazon_fee_total: e[:amazon_fee_sum].to_f.round(2), refund_amazon_fee_total: e[:refund_amazon_fee_sum].to_f.round(2), prep_fee: prep_fee, beta_prep_fee: beta_prep_fee, beta_sales_price_profit: beta_sales_price_profit, work_orders_quantity: work_orders_quantity}
      end
      skus << sku_data
    end
    skus
  end
  def order_prep_fee(amz_order_quantity, work_orders_quantity, sku_prep_fee)
    order_prep_fee = 0
    if work_orders_quantity >= amz_order_quantity
      order_prep_fee = amz_order_quantity * sku_prep_fee
    elsif work_orders_quantity > 0 && amz_order_quantity > 0
      order_prep_fee = work_orders_quantity * sku_prep_fee
    end
    work_orders_quantity -= amz_order_quantity
    [order_prep_fee, work_orders_quantity]
  end
end