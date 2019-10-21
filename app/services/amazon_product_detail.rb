require 'mechanize'
require 'thread'
require 'user_agent'

class AmazonProductDetail

  def initialize(asins, thread_size=1, proxy_usage=false)
    @thread_size = thread_size
    @asins = asins
    @search_key_semaphore = Mutex.new
    @proxy_index_semaphore = Mutex.new
    @not_found_semaphore = Mutex.new
    @_cached_records = Vendorasin.where(asin: @asins).to_a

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
    if vendor_asin.outer_category.present?
      import_sales_rank_for_asin(agent, vendor_asin)
    else
      url = "https://www.amazon.com/dp/#{vendor_asin.asin}"
      seller_page = send_request(agent, url)
      parse_detail(agent, seller_page, vendor_asin) if seller_page.present?
    end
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

    puts "#{vendor_asin.asin}: #{outer_category}"
    if outer_category.present?
      outer_category = 'Kitchen & Dining' if outer_category == 'Kitchen & Dg'
      vendor_asin.update(outer_category: outer_category)
      import_sales_rank_for_asin(agent, vendor_asin)
    end
  end

  def import_sales_rank_for_asin(agent, vendor_asin)
    headers = {
      "User-Agent" => "Mozilla/5.0 (Windows NT 10.0; WOW64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/49.0.2623.87 Safari/537.36",
      "Referer"  => "http://www.junglescout.com/estimator/"
    }
    outer_category = vendor_asin.outer_category.gsub(" ", "+").gsub("&", "%26").gsub(",", "%2C")
    url = "https://api.junglescout.com/api/v1/sales_estimator?rank=#{vendor_asin.salesrank}&category=#{outer_category}&store=us"
    result = send_request(Mechanize.new, url, nil, headers)
    return if result.blank?
    result = JSON.parse(result.body)
    if result["status"]
      sales_per_month = result["estSalesResult"] == "N.A." ? 0 : result["estSalesResult"].to_i
      vendor_asin.update(salespermonth: sales_per_month)
    end

  end

  def get_proxy_index
    while (true)
      @cur_proxy_index += 1
      @cur_proxy_index = 0 if @cur_proxy_index == @proxy_count

      break unless @blocked_proxy_index_array.include?(@proxy_array[@cur_proxy_index].ip)
    end
  end

  def change_proxy(agent)
    @proxy_index_semaphore.synchronize do
      if @proxy_array[@cur_proxy_index]
        get_proxy_index()
        if @proxy_array[@cur_proxy_index].user
          agent.set_proxy(@proxy_array[@cur_proxy_index].ip, @proxy_array[@cur_proxy_index].port, @proxy_array[@cur_proxy_index].user, @proxy_array[@cur_proxy_index].password)
        else
          agent.set_proxy(@proxy_array[@cur_proxy_index].ip, @proxy_array[@cur_proxy_index].port)
        end
      end
    end

  end

  def get_available
    @search_key_semaphore.synchronize {
      if @_cached_records.blank?
        @_cached_records = Vendorasin.where(asin: @asins, outer_category: nil).to_a
      end

      vendor_asin = @_cached_records.shift
      if vendor_asin
        vendor_asin
      else
        false
      end
    }
  end

  def agent_object
    agent = Mechanize.new
    agent.read_timeout = 5
    agent.open_timeout = 5
    agent.keep_alive = false
    agent.verify_mode = OpenSSL::SSL::VERIFY_NONE
    agent.user_agent = UserAgent.random
    agent.idle_timeout = 5
    agent.pluggable_parser.default = Mechanize::Page

    agent
  end

  def send_request(agent, uri, params = nil, headers = {}, optoins = {})
    tries = 0
    max_tries = 50
    page = nil?
    agent.cookie_jar.clear!
    agent.history.clear
    agent.user_agent = UserAgent.random

    begin
      page = params.nil? ? agent.get(uri, [], nil, headers) : agent.post(uri, params, headers)

      while (page.body.include? "re not a robot") && (tries < max_tries)
        agent.cookie_jar.clear!
        agent.history.clear
        agent.user_agent = UserAgent.random
        change_proxy(agent) if @proxy_usage
        page = params.nil? ? agent.get(uri) : agent.post(uri, params, headers)
        tries += 1
      end
    rescue Mechanize::ResponseCodeError => ex
      puts  "Response error: HTTP #{ex.response_code} from #{uri}, proxy: #{agent.proxy_addr}"

      tries += 1
      if (tries < max_tries) && (ex.response_code.to_s != '404')
        change_proxy(agent) if @proxy_usage
        retry
      end

      if ex.response_code.to_s == '404'
        remove_asin_from_list(uri.split('/').last)
      end
    rescue StandardError => ex
      puts  "Message: #{ex.message} from #{uri}, proxy: #{agent.proxy_addr}"


      tries += 1
      if tries < max_tries
        change_proxy(agent) if @proxy_usage
        retry
      end
    end
    page
  end

  def remove_asin_from_list(asin)
    @not_found_semaphore.synchronize {
      @asins.delete(asin)
    }
  end
end
