class AffiliateInvoiceService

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

  def create_csv(month, year, affiliate)
    start_date = 1.month.ago.beginning_of_month
    end_date = 1.month.ago.end_of_month
    s3_csv_object = nil
    FileUtils::mkdir_p 'public/affiliate_data/csvs' unless File.directory?('public/affiliate_data/csvs')
    save_path = Rails.root.join("public/affiliate_data/csvs","#{month}_#{year}_#{affiliate.id}_#{affiliate.email}.csv")
    csv = CSV.open(save_path, "w") do |csv|
      csv << ["SellerSku", "Sales", "Cost", "Profit", "30\% profit"]
      user_skus = affiliate.seller_skus.valid.includes(:inventory_histories, user: :role, vendorasin: :asin_sellers, recent_vendor: [:warehouse_vendor, user: :role], vendoritems: :vendor).joins(:financial_events).where(FiltersService.purchase_date_query_string_for_events(start_date, end_date)).uniq
      user_skus.each do |sku|
        csv << sku.sales_data(start_date, end_date)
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
end