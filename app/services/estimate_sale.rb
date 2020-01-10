class EstimateSale < BaseService

  def initialize(asins, thread_size = 20, proxy_usage = true)
    @thread_size = thread_size
    @proxy_index_semaphore = Mutex.new
    @search_key_semaphore = Mutex.new
    @_cached_records = Vendorasin.where(asin: asins).to_a

    @proxy_usage = proxy_usage
    @proxy_array = Proxy.order("user DESC, id ASC").all
    @proxy_count = @proxy_array.count
    @cur_proxy_index = 0
  end

  def start()
      puts "Proxy usage: #{@proxy_usage}"
      puts "Total proxies: #{@proxy_array.size}"

      @threads = []
      (0...@thread_size).each do |thread_cnt|
        @threads << Thread.new { do_scrap() }
      end
      @threads.each { |t| t.join }
    rescue => ex
      puts ex.message
      puts ex.backtrace.join("\n")
      puts "*********** Died ************"
  end

  def do_scrap
    agent = agent_object()
    change_proxy(agent) if @proxy_usage

    while(vendor_asin = get_available())
      next if vendor_asin.asin.blank?
      begin
        process_outer_category_query(agent, vendor_asin)
        process_estimate_sale_query(agent, vendor_asin)
      rescue StandardError => ex
        puts ex
        puts ex.backtrace.join("\n")
        puts "*********** Retry ************"
      end
    end

    puts  "Scraper thread is finished."
    Thread.exit()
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

  def get_available
    @search_key_semaphore.synchronize {
      vendor_asin = @_cached_records.shift
      vendor_asin ? vendor_asin : false
    }
  end
end
