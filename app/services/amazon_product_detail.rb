class AmazonProductDetail < BaseService

  def initialize(asins, thread_size = 1, proxy_usage = false)
    @thread_size = thread_size
    @asins = asins
    @proxy_index_semaphore = Mutex.new
    @search_key_semaphore = Mutex.new

    @_cached_records = Vendorasin.where(asin: @asins).where("outer_category IS NULL OR outer_category = '' OR notes IS NULL OR notes = ''").to_a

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
      next if vendor_asin.asin.blank?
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
    product_description = page.xpath(".//div[@id='productDescription']/p").text.strip
    product_description = "NO" if product_description.blank?

    if (outer_category.present?) || (product_description.present?)
      outer_category = 'Kitchen & Dining' if outer_category == 'Kitchen & Dg'
      vendor_asin.update(outer_category: outer_category, notes: product_description)
    end

  end


  def get_available
    @search_key_semaphore.synchronize {
      puts "Remaining: #{@_cached_records.count}"
      vendor_asin = @_cached_records.shift
      vendor_asin ? vendor_asin : false
    }
  end

end
