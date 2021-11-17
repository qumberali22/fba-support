class EstimatedSaleService < BaseService
  def initialize(ids, proxy_usage = true)
    @_cached_records = Vendorasin.where(id: ids).to_a

    @proxy_usage = proxy_usage
    @cur_proxy_index = 0
  end

  def sync_estimated_sale
    @_cached_records.each do |vendor_asin|
      agent = agent_object()
      process_outer_category_query(agent, vendor_asin)
      process_estimate_sale_query(agent, vendor_asin)
    end
  end

  def process_estimate_sale_query(agent, vendor_asin)
    headers = {
      "User-Agent" => "Mozilla/5.0 (Windows NT 10.0; WOW64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/49.0.2623.87 Safari/537.36",
      "Referer"  => "http://www.junglescout.com/estimator/"
    }
    outer_category = vendor_asin.outer_category.to_s.gsub(" ", "+").gsub("&", "%26").gsub(",", "%2C")
    url = "https://api.junglescout.com/api/v1/sales_estimator?rank=#{vendor_asin.salesrank}&category=#{outer_category}&store=us"
    result = send_request(agent, url, nil, headers)
    import_sales_rank_for_asin(result, vendor_asin) if result.present?
  end

  def import_sales_rank_for_asin(result, vendor_asin)
    result = JSON.parse(result.body)
    if result["status"]
      sales_per_month = result["estSalesResult"] == "N.A." ? 0 : result["estSalesResult"].to_i
      vendor_asin.update(salespermonth: sales_per_month)
    end
  end

  def process_outer_category_query(agent, vendor_asin)
    url = "https://www.amazon.com/dp/#{vendor_asin.asin}"
    seller_page = send_request(agent, url)
    parse_detail(agent, seller_page, vendor_asin) if seller_page.present?
  end

  def parse_detail(agent, page, vendor_asin)
    outer_category = ''
    prime_category_text = page.xpath(".//th[contains(., 'Best Sellers Rank')]/following-sibling::td[1]/span/span").text.strip
    outer_category = prime_category_text[/\in.*?\(/].to_s.gsub('in', '').to_s.gsub('(', '').to_s.squish if prime_category_text.present?
    main_categ = page.xpath(".//li[@id='SalesRank']/a/..").text.strip.to_s.squish

    outer_category = main_categ[/\in.*?\(/].to_s.gsub('in', '').to_s.gsub('(', '').to_s.squish if outer_category.blank?
    breadcrum = page.xpath(".//div[@id = 'wayfinding-breadcrumbs_feature_div']//a").first
    outer_category = breadcrum.text.to_s.strip if breadcrum && outer_category.blank?

    outer_category_text = page.xpath(".//td[contains(., 'Best Sellers Rank')]/following-sibling::td[1]").text.strip
    outer_category = outer_category_text[/\in.*?\(/].to_s.gsub('in', '').to_s.gsub('(', '').to_s.squish if outer_category_text.present?
    if (outer_category.present?)
      outer_category = 'Kitchen & Dining' if outer_category == 'Kitchen & Dg'
      vendor_asin.update(outer_category: outer_category)
    end
  end

end