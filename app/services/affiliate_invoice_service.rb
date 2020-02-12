class AffiliateInvoiceService

  def create_pdf(month, year, affiliate, sales_data, invoice)
    s3_pdf_object = nil
    view = ActionView::Base.new('app/views', {},  ActionController::Base.new)
    FileUtils::mkdir_p "public/affiliate_data/pdfs" unless File.directory?('public/affiliate_data/pdfs')
    pdf = WickedPdf.new.pdf_from_string(
      view.render(template: 'invoices/affiliate_invoice.html.erb', page_size: 'Letter',dpi: 'dpi', locals: {affiliate: affiliate, sales_data: sales_data})
      )
    save_path = Rails.root.join('public/affiliate_data/pdfs',"#{month}_#{year}_#{affiliate.id}_#{affiliate.email}.pdf")
    File.open(save_path, 'wb') do |file|
      file << pdf
      s3_pdf_object = S3_BUCKET.put_object({ key: "#{month}_#{year}_#{affiliate.id}_#{affiliate.email}.pdf", body: open(file, 'rb'), acl: 'public-read'})
    end
    s3_pdf_object
  end

  def create_csv(month, year, affiliate)
    s3_csv_object = nil
    FileUtils::mkdir_p 'public/affiliate_data/csvs' unless File.directory?('public/affiliate_data/csvs')
    save_path = Rails.root.join("public/affiliate_data/csvs","#{month}_#{year}_#{affiliate.id}_#{affiliate.email}.csv")
    csv = CSV.open(save_path, "w") do |csv|
      csv << ["SellerSku", "Sales", "Cost", "Profit With Cost", "Profit Without Cost", "30\% profit With Cost"]
      affiliate.seller_skus.each do |sku|
        csv << sku.sales_data(1.month.ago.beginning_of_month, 1.month.ago.end_of_month)
      end
    end
    s3_csv_object = S3_BUCKET.put_object({ key: "#{month}_#{year}_#{affiliate.id}_#{affiliate.email}.csv", body: open(save_path, 'rb'), acl: 'public-read'})
    s3_csv_object
  end

  def upload_zip(month, year, manager)
    pdfs_path = Rails.root.to_s + "/public/affiliate_data/pdfs"
    unless Dir[pdfs_path + "/*" ].empty?
      pdfs_archive = pdfs_path + "/#{month}_#{year}_manager_#{manager.id}.zip"
      `rm "#{pdfs_archive}"`
      `zip -rj "#{pdfs_archive}" "#{pdfs_path}"`

      s3_pdfs_object = S3_BUCKET.put_object({ key: "#{month}_#{year}_manager_#{manager.id}_pdfs.zip", body: open(pdfs_archive, 'rb'), acl: 'public-read'})
      `rm -fr public/affiliate_data/pdfs/*`
    end

    csvs_path = Rails.root.to_s + "/public/affiliate_data/csvs"
    unless Dir[csvs_path + "/*" ].empty?
      pdfs_archive = csvs_path + "/#{month}_#{year}_manager_#{manager.id}.zip"
      `rm "#{pdfs_archive}"`
      `zip -rj "#{pdfs_archive}" "#{csvs_path}"`

      s3_csvs_object = S3_BUCKET.put_object({ key: "#{month}_#{year}_manager_#{manager.id}_csvs.zip", body: open(pdfs_archive, 'rb'), acl: 'public-read'})
      `rm -fr public/affiliate_data/csvs/*`
    end
  end

end