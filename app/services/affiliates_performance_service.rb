require 'axlsx'
class AffiliatesPerformanceService

  def initialize(start_date = 7.days.ago, end_date = Date.current)
    @start_date = start_date
    @end_date = end_date
  end

  def agenerate_reports
    FileUtils::mkdir_p 'public/test' unless File.directory?('public/test')
    save_path = Rails.root.join("public/test","affiliates_performance_report.xlsx")
    xlsx_package = Axlsx::Package.new
    xlsx_package.use_autowidth = true
    work_book = xlsx_package.workbook

    User.affiliate_managers.each do |manager|
      work_book.add_worksheet(name: "#{manager.full_name}") do |sheet|
        total_stats = []
        work_book.styles.fonts.first.name = 'Calibri'

        headers = ["#", "Name", "Email", "Sales Units", "Sales Amount", "Cost", "Profit", "30\% Profit", "Margin", "Skus Missing Cost", "# Of stranded skus", "30 day average", "Total Sellable Cost", "Inbound Cost", "Sell Through Rate"]
        header_row = sheet.add_row headers, b: true, sz: 15, a: true

        manager.affiliates.each_with_index do |affiliate, index|
          sales_data = affiliate_performance_from_financials(affiliate, index)
          sheet.add_row sales_data, sz: 15, a: true
        end
      end
    end
    File.write(save_path, xlsx_package.to_stream.read)
  end

  def affiliate_performance_from_financials user, index
    sales_data = FinancialStatsGenerator.call(user: user, start_date: @start_date, end_date: @end_date, for_invoices: true)
    sales_data_30_days = FinancialStatsGenerator.call(user: user, start_date: 30.days.ago, end_date: Date.current, for_invoices: true)
    sales_data_1_day = FinancialStatsGenerator.call(user: user, start_date: Date.current, end_date: Date.current, for_invoices: true)
    sellable_cost = user.seller_skus.valid.where(stranded: false).sum{|ssku| ssku.sellable_cost}
    sell_through_rate = sales_data[:total_sale_amount] / sales_data[:total_sale_cost_price]
    [index + 1, user.full_name, user.email, sales_data[:total_units_sold], sales_data[:total_sale_amount], sales_data[:total_sale_cost_price], sales_data[:sale_price_profit], sales_data[:sale_price_profit] * 0.3, sales_data[:margin], sales_data[:missing_cost_skus], user.seller_skus.where(stranded: true).count, sales_data_30_days[:total_sale_amount] / 30, sellable_cost, user.seller_skus.sum("inbound_quantity * cost"), sell_through_rate.nan? ? 0 : sell_through_rate]
  end

end
