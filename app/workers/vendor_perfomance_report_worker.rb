require 'axlsx'
class VendorPerfomanceReportWorker
  include Sidekiq::Worker
  include Sidekiq::Status::Worker

  sidekiq_options retry: false, backtrace: true, queue: :default

  def perform()
    generate_report
  end

  def generate_report
    FileUtils::mkdir_p 'public/vendors_performance_reports' unless File.directory?('public/vendors_performance_reports')
    dir_path = Rails.root.join('public/vendors_performance_reports')
    save_path = dir_path.join("Vendors_Daily_Performance_Report_#{Date.current.to_s}.xlsx")

    xlsx_package = Axlsx::Package.new
    xlsx_package.use_autowidth = true
    work_book = xlsx_package.workbook
    xlsx_package.use_autowidth = true
    query = "vendors.name LIKE '%#{vendors.first}'"
    vendors[2..-1].each do |vendor|
      query += " OR vendors.name LIKE '%#{vendor}'"
    end
    stats = FinancialEvent.principal.joins(seller_sku: :recent_vendor).where(posted_date: Date.yesterday).where(query).select('financial_events.*, vendors.name as vendor_name, SUM(amount) as sales, SUM(quantity) as units').group(:vendor_name, :seller_sku_id).map{|stat| { vendor: stat['vendor_name'], sku: stat[:seller_sku_id], sales: stat[:sales], units: stat[:units] }}
    work_book.add_worksheet(name: "Vendor Sales") do |sheet|
      sheet.add_row ['', '', '', '']
      sheet.add_row ['Vendor', 'Total Sales']
      vendors.each do |vendor|
        stat_per_vendor = stats.select { |stat| stat[:vendor].include?(vendor) }
        next if stat_per_vendor.blank?

        sheet.add_row [stat_per_vendor.first[:vendor], stat_per_vendor.sum{ |stat| stat[:sales] }.round(2)], b: true, sz: 15, a: true
      end

      sheet.add_row ['', '', '', '']
      stats = stats.group_by{ |stat| stat[:vendor] }.values
      stats = stats.each{ |stat| stat.sort_by!{|stat_per_vendor| stat_per_vendor[:sales]}}
      headers = [ "SKU", "Vendor", "Sales Amount", "Quantity"]
      sheet.add_row headers, b: true, sz: 15, a: true

      stats.each do |stat_per_vendor|
        stat_per_vendor.each do |stat|
          stat_row = [stat[:sku], stat[:vendor], stat[:sales].round(2), stat[:units]]
          sheet.add_row stat_row, sz: 15, a: true
        end
      end
      sheet.add_row ['', '', '', '']
    end
    File.write(save_path, xlsx_package.to_stream.read)
    UserMailer.vendors_performance_report('zain.asif@qbatch.com', save_path).deliver_now

    `rm -fr public/vendors_performance_reports`
  end

  def vendors
    [
      '11111', '12222', '13333', '14444', '15555',
      '16666', '17777', '18888', '19999', '20000', '21111',
      '22222', '23333', '24444', '25555', '26666', '27777', '28888',
      '29999', '30000', '311111', '32222', '33333', '34444', '35555', '36666'
    ]
  end

end
