class JungleScoutEstSale < BaseService

  def initialize(asins, thread_size=1, proxy_usage=false)
    @thread_size = thread_size
    @asins = asins
    @search_key_semaphore = Mutex.new
    @proxy_index_semaphore = Mutex.new
    @not_found_semaphore = Mutex.new
    @_cached_records = Vendorasin.where(asin: @asins).where.not(outer_category: nil).to_a

    @proxy_usage = proxy_usage
    @proxy_array = Proxy.order("user DESC, id ASC").all
    @proxy_count = @proxy_array.count
    @cur_proxy_index = 0
    @blocked_proxy_index_array = []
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
      puts "Remaining: #{@_cached_records.count}"
      retries = 0
      begin
        process_query(agent, vendor_asin)
      rescue StandardError => ex
        puts ex
        puts ex.backtrace.join("\n")
        puts "*********** Retry ************"
        retries += 1
        retry if retries <= 3
        change_proxy(agent)
      end
    end

    puts  "Scraper thread is finished."
    Thread.exit()
  end

  def process_query(agent, vendor_asin)
    headers = {
      "User-Agent" => "Mozilla/5.0 (Windows NT 10.0; WOW64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/49.0.2623.87 Safari/537.36",
      "Referer"  => "http://www.junglescout.com/estimator/"
    }
    outer_category = vendor_asin.outer_category.gsub(" ", "+").gsub("&", "%26").gsub(",", "%2C")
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

  def get_available
    @search_key_semaphore.synchronize {
      vendor_asin = @_cached_records.shift
      if vendor_asin
        vendor_asin
      else
        false
      end
    }
  end

end
