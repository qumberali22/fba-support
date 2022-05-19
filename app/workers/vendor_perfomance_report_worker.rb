require 'axlsx'
class VendorPerfomanceReportWorker
  include Sidekiq::Worker
  include Sidekiq::Status::Worker

  sidekiq_options retry: false, backtrace: true, queue: :default

  def perform()
    generate_report
  end

  def generate_report
    FileUtils::mkdir_p 'public/vendors_sales_reports' unless File.directory?('public/vendors_sales_reports')
    dir_path = Rails.root.join('public/vendors_sales_reports')
    save_path = dir_path.join("Vendors_Daily_Performance_Report_#{Date.current.to_s}.xlsx")

    xlsx_package = Axlsx::Package.new
    xlsx_package.use_autowidth = true
    work_book = xlsx_package.workbook
    xlsx_package.use_autowidth = true
    query = "vendors.name LIKE '%#{vendor_codes.first}'"
    vendor_codes[2..-1].each do |vendor|
      query += " OR vendors.name LIKE '%#{vendor}'"
    end
    stats = FinancialEvent.principal.joins(seller_sku: :recent_vendor).where(posted_date: Date.yesterday.midnight..Date.yesterday.end_of_day).where(query).select('financial_events.*, vendors.name as vendor_name, seller_skus.sku as sku, SUM(amount) as sales, SUM(quantity) as units').group(:vendor_name, :seller_sku_id).map{|stat| { vendor: stat['vendor_name'], sku: stat[:sku], sales: stat[:sales], units: stat[:units] }}
    work_book.add_worksheet(name: "Vendor Sales") do |sheet|
      sheet.add_row ['', '', '', '']
      sheet.add_row ['Vendor', 'Total Sales']
      vendor_codes.each_with_index do |vendor, index|
        stat_per_vendor = stats.select { |stat| stat[:vendor].include?(vendor) }
        sheet.add_row [vendors[index], "#{stat_per_vendor.sum{ |stat| stat[:sales] }.round(2)}$"], b: true, sz: 15, a: true
      end

      sheet.add_row ['', '', '', '']
      stats = stats.group_by{ |stat| stat[:vendor] }.values
      stats = stats.each{ |stat| stat.sort_by!{|stat_per_vendor| -stat_per_vendor[:sales]}}
      headers = [ "SKU", "Vendor", "Sales Amount", "Quantity"]
      sheet.add_row headers, b: true, sz: 15, a: true

      stats.each do |stat_per_vendor|
        stat_per_vendor.each do |stat|
          stat_row = [stat[:sku], stat[:vendor], "#{stat[:sales].round(2)}$", stat[:units]]
          sheet.add_row stat_row, sz: 15, a: true
        end
      end
      sheet.add_row ['', '', '', '']
    end
    File.write(save_path, xlsx_package.to_stream.read.force_encoding('utf-8'))
    UserMailer.vendors_sales_report('martin@sales.support', save_path).deliver_now

    `rm -fr public/vendors_sales_reports`
  end

  def vendor_codes
    [
      '11111', '12222', '13333', '14444', '15555',
      '16666', '17777', '18888', '19999', '20000', '21111',
      '22222', '23333', '24444', '25555', '26666', '27777', '28888',
      '29999', '30000', '311111', '32222', '33333', '34444', '35555', '36666'
    ]
  end

  def vendors
    [
      'KEHE - 11111', 'Palko - 12222', 'Lee Distributors - 13333', 'UNFI - 14444', 'Kinray - 15555',
      'Crow Shooting Supply - 16666', '1 Hour Delivery - 17777', 'Threshold Enterprises Ltd - 18888',
      'Ultra/Standard Distributors - 19999', 'Gun Accessory Supply - 20000', "TONY CHACHERE'S - 21111",
      'Tweaker Energy - 22222', 'Jelly Belly - 23333', 'Innovation Natural - 24444', 'UPD inc. - 25555',
      'BARGAIN WHOLESALE - 26666', 'STARWEST BOTANICAL INC - 27777', 'SHEPHER DISTRIBUTOR  - 28888',
      'AURORA GIFTS - 29999', 'FRANKEL AND FRANKEL - 30000', 'FRONTIER-COOP - 311111', 'GREAT LAKES WHOLESALE - 32222',
      'TROPICAL ISLE LIVING - 33333', 'NORPRO - 34444', 'Tropical Isle - 35555', 'Tweaker Energy - 36666'
    ]
  end
end
