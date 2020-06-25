require 'axlsx'
class AffiliatesPerformanceService

  def initialize(start_date = 7.days.ago, end_date = Date.current)
    @start_date = start_date
    @end_date = end_date
  end

  def agenerate_reports
    FileUtils::mkdir_p 'public/test' unless File.directory?('public/test')
    save_path = Rails.root.join("public/test","affiliates_performance_report_#{Date.current.to_s}.xlsx")
    xlsx_package = Axlsx::Package.new
    xlsx_package.use_autowidth = true
    work_book = xlsx_package.workbook

    User.affiliate_managers.each do |manager|
      work_book.add_worksheet(name: "#{manager.full_name}") do |sheet|
        affiliates_stats = all_affiliates_stats(manager)
        # affiliates_stats.map{|a| a[3..7]}.transpose.map {|x| x.reduce(:+)}
        total_stats = []
        total_stats = affiliates_stats.map{|a| [a[:total_units_sold], a[:total_sale_amount], a[:total_sale_cost_price], a[:sale_price_profit], a[:sale_price_profit_30_per]]}.transpose.map {|x| x.reduce(:+)}

        work_book.styles.fonts.first.name = 'Calibri'

        sheet.add_row ["Total Sales Units", total_stats[0].to_f], b: true, sz: 15, a: true
        sheet.add_row ["Total Sales Amount", total_stats[1].to_f], b: true, sz: 15, a: true
        sheet.add_row ["Total Cost", total_stats[2].to_f], b: true, sz: 15, a: true
        sheet.add_row ["Total Profit",total_stats[3].to_f], b: true, sz: 15, a: true
        sheet.add_row ["Total 30% Profit", total_stats[4].to_f], b: true, sz: 15, a: true
        sheet.add_row ["", "", "", ""]

        headers = ["#", "Name", "Email", "Sales Units", "Sales Amount", "Cost", "Profit", "30\% Profit", "Margin", "Skus Missing Cost", "# Of stranded skus", "30 day average", "Total Sellable Cost", "Inbound Cost", "Sell Through Rate"]
        header_row = sheet.add_row headers, b: true, sz: 15, a: true

        affiliates_stats.each do |stat|
          stat_row = [stat[:index], stat[:full_name], stat[:email], stat[:total_units_sold], stat[:total_sale_amount], stat[:total_sale_cost_price], stat[:sale_price_profit], stat[:sale_price_profit_30_per], stat[:margin], stat[:missing_cost_skus], stat[:stranded], stat[:avg_30_days], stat[:sellable_cost], stat[:inbound_cost], stat[:sell_through_rate]]
          sheet.add_row stat_row, sz: 15, a: true
        end
      end
    end
    File.write(save_path, xlsx_package.to_stream.read)
  end

  def all_affiliates_stats(manager)
    affiliates_stats = []
    manager.affiliates.each_with_index do |affiliate, index|
      affiliates_stats << affiliate_performance_from_financials(affiliate, index)
    end
    affiliates_stats
  end

  def affiliate_performance_from_financials user, index
    sales_data = FinancialStatsGenerator.call(user: user, start_date: @start_date, end_date: @end_date, for_invoices: true)
    sales_data_30_days = FinancialStatsGenerator.call(user: user, start_date: 30.days.ago, end_date: Date.current, for_invoices: true)
    sales_data_1_day = FinancialStatsGenerator.call(user: user, start_date: Date.current, end_date: Date.current, for_invoices: true)
    sellable_cost = user.seller_skus.valid.where(stranded: false).sum{|ssku| ssku.sellable_cost}
    sell_through_rate = sales_data[:total_sale_amount] / sales_data[:total_sale_cost_price]
    # [index + 1, user.full_name, user.email, sales_data[:total_units_sold], sales_data[:total_sale_amount], sales_data[:total_sale_cost_price], sales_data[:sale_price_profit], sales_data[:sale_price_profit] * 0.3, sales_data[:margin], sales_data[:missing_cost_skus], user.seller_skus.where(stranded: true).count, sales_data_30_days[:total_sale_amount] / 30, sellable_cost, user.seller_skus.sum("inbound_quantity * cost"), sell_through_rate.nan? ? 0 : sell_through_rate]
    {
      index: index + 1,
      full_name: user.full_name,
      email: user.email,
      total_units_sold: sales_data[:total_units_sold],
      total_sale_amount: sales_data[:total_sale_amount],
      total_sale_cost_price: sales_data[:total_sale_cost_price],
      sale_price_profit: sales_data[:sale_price_profit],
      sale_price_profit_30_per: sales_data[:sale_price_profit] * 0.3,
      margin: sales_data[:margin],
      missing_cost_skus: sales_data[:missing_cost_skus],
      stranded: user.seller_skus.where(stranded: true).count,
      avg_30_days: sales_data_30_days[:total_sale_amount] / 30,
      sellable_cost: sellable_cost,
      inbound_cost: user.seller_skus.sum("inbound_quantity * cost"),
      sell_through_rate: sell_through_rate.nan? ? 0 : sell_through_rate}
  end

end
