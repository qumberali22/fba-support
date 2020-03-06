class AffiliateInvoiceService
  TOTAL_AMOUNT_FINANCIAL_EVENTS = FinancialEvent::TOTAL_AMOUNT_FINANCIAL_EVENTS.map { |s| "'#{s}'" }.join(', ').freeze
  OTHERS_FINANCIAL_EVENTS = FinancialEvent::OTHERS_FINANCIAL_EVENTS.map { |s| "'#{s}'" }.join(', ').freeze
  FINANCIALS_EVENTS_STATS_SQL = <<-SQL.squish
    financial_events.seller_sku_id AS seller_sku_id,
    SUM(IF(financial_events.amount_type = 'Principal', financial_events.quantity, 0)) AS principal_quantity_sum,
    SUM(IF(financial_events.amount_type = 'Principal', financial_events.amount, 0)) AS principal_amount_sum,
    SUM(IF(financial_events.amazon_order_id IS NOT NULL AND financial_events.amount_type IN (#{TOTAL_AMOUNT_FINANCIAL_EVENTS}), financial_events.amount, 0)) AS amazon_fee_sum,
    SUM(IF(financial_events.amazon_order_id IS NOT NULL AND financial_events.amount_type NOT IN (#{OTHERS_FINANCIAL_EVENTS}), financial_events.amount, 0)) AS amazon_financials_sum,
    SUM(IF(financial_events.amazon_order_id IS NOT NULL AND financial_events.amount_type = 'PromotionMetaDataDefinitionValue', financial_events.amount, 0)) AS amazon_promotions_sum
  SQL
  INVENTORY_HISTORY_STATS_SQL = <<-SQL.squish
    inventory_histories.seller_sku_id AS seller_sku_id,
    COUNT(DISTINCT IF(inventory_histories.created_at BETWEEN '#{(Time.now - 1.days).to_s(:db)}' AND '#{Time.now.to_s(:db)}', DATE(inventory_histories.created_at), null)) AS count_for_1_day,
    COUNT(DISTINCT IF(inventory_histories.created_at BETWEEN '#{(Time.now - 7.days).to_s(:db)}' AND '#{Time.now.to_s(:db)}', DATE(inventory_histories.created_at), null)) AS count_for_7_days,
    COUNT(DISTINCT IF(inventory_histories.created_at BETWEEN '#{(Time.now - 30.days).to_s(:db)}' AND '#{Time.now.to_s(:db)}', DATE(inventory_histories.created_at), null)) AS count_for_30_days,
    COUNT(DISTINCT IF(inventory_histories.created_at BETWEEN '#{(Time.now - 60.days).to_s(:db)}' AND '#{Time.now.to_s(:db)}', DATE(inventory_histories.created_at), null)) AS count_for_60_days
  SQL

  def create_pdf(month, year, affiliate, sales_data, invoice)
    s3_pdf_object = nil
    view = ActionView::Base.new('app/views', {},  ActionController::Base.new)
    FileUtils::mkdir_p "public/affiliate_data/pdfs" unless File.directory?('public/affiliate_data/pdfs')
    pdf = WickedPdf.new.pdf_from_string(
      view.render(template: 'invoices/affiliate_invoice.html.erb', page_size: 'Letter',dpi: 'dpi', locals: {affiliate: affiliate, sales_data: sales_data, invoice: invoice})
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
    save_path = Rails.root.join("public/affiliate_data/csvs","#{month}_#{year}_#{affiliate.id}_#{affiliate.email}.csv")
    csv = CSV.open(save_path, "w") do |csv|
      csv << ["SellerSku", "Sales Units", "Sales Amount", "Cost", "Profit", "30\% profit"]
      user_skus = skus_data(affiliate, start_date, end_date)
      user_skus.each do |sku|
        csv << [sku['sku'], sku['sold_units'], sku['sold_amount_for_sales'].round(2), sku['bundle_cost'].round(2), sku['pack_sale_price_profit'].round(2), (sku['pack_sale_price_profit'] * 0.3).round(2)]
      end
    end
    s3_csv_object = S3_BUCKET.put_object({ key: "#{month}_#{year}_#{affiliate.id}_#{affiliate.email}.csv", body: open(save_path, 'rb'), acl: 'public-read'})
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
    affiliate_skus = affiliate.seller_skus.valid.includes(:inventory_histories, user: :role, vendorasin: :asin_sellers, recent_vendor: [:warehouse_vendor, user: :role], vendoritems: :vendor).joins(:financial_events).where(query).uniq
    financials_events_stats = FinancialEvent.with_orders.where(seller_sku_id: affiliate_skus.pluck(:id))
                                          .where(query)
                                          .group('financial_events.seller_sku_id')
                                          .select(FINANCIALS_EVENTS_STATS_SQL).to_a
    inventory_history_stats = InventoryHistory.where(seller_sku_id: affiliate_skus.pluck(:id))
                                            .group('inventory_histories.seller_sku_id')
                                            .with_stock.select(INVENTORY_HISTORY_STATS_SQL).to_a
    affiliate_skus.as_json(start_date: start_date, end_date: end_date,
                                  financials_events_stats: financials_events_stats,
                                  inventory_history_stats: inventory_history_stats)
  end
end