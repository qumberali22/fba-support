class AmazonProductDetail < BaseService

  def initialize(records_limit = 2000, proxy_usage = true)
    @records_limit = records_limit
    @proxy_index_semaphore = Mutex.new
    @search_key_semaphore = Mutex.new
    @data_set_semaphore = Mutex.new
    @file_semaphore = Mutex.new

    @proxy_usage = proxy_usage
    @proxy_array = Proxy.order("user DESC, id ASC").all
    @proxy_count = @proxy_array.count
    @cur_proxy_index = 0
  end

  def start()
    puts "Total proxies: #{@proxy_array.size}"
    while (file = get_available_file())
      puts "File Id: #{file.id}, File Name: #{file.file_name}"
      entries = file.entries.where(service_status: "4").limit(@records_limit)
      asins = entries.where.not(asin: nil).pluck(:asin)
      ids = entries.ids
      entries.update_all(service_status: "4.5")

      @_cached_records = Vendorasin.where(asin: asins).where("outer_category IS NULL OR outer_category = '' OR notes IS NULL OR notes = ''").to_a

      thread_size = @_cached_records.count < 100 ? @_cached_records.count : 100
      begin
        threads = []
        @data_set = []
        @columns = [:asin, :outer_category, :notes]
        (0...thread_size).each_with_index do |thread_cnt, thread_num|
          threads << Thread.new { do_scrap(thread_num) }
        end

        threads.each { |t| t.join }
        Vendorasin.import(@columns, @data_set, validate: true, on_duplicate_key_update: [:outer_category, :notes])
        Entry.where(id: @ids).update_all(service_status: '5')
        file.update(scraping_last_processed_at: Time.now)
      rescue => ex
        puts ex.message
        puts ex.backtrace.join("\n")
        ExceptionNotifier.notify_exception(
          ex,
          data: { file_upload_id: file.id, error: ex.message.first(200)}
        )
        file.update(scraping_last_processed_at: Time.now)
        puts "*********** Died ************"
      end
    end
  end

  def do_scrap(thread_num)
    agent = agent_object()
    change_proxy(agent) if @proxy_usage
    while(vendor_asin = get_available())
      puts "#{Time.now}, Thread: #{thread_num}, End fetching vendor_asin"
      next if vendor_asin.asin.blank?
      begin
        process_query(agent, vendor_asin, thread_num)
        puts "#{Time.now}, Thread: #{thread_num}, Start fetching vendor_asin"
      rescue StandardError => ex
        puts ex
        puts ex.backtrace.join("\n")
        puts "*********** Retry ************"
      end
    end

    puts  "Scraper thread is finished."
    Thread.exit()
  end

  def process_query(agent, vendor_asin, thread_num)
    url = "https://www.amazon.com/dp/#{vendor_asin.asin}"
    seller_page = send_request(agent, url, nil, {}, thread_num: thread_num)
    puts "#{Time.now}, Thread: #{thread_num}, Start Scrapeing"
    parse_detail(agent, seller_page, vendor_asin, thread_num) if seller_page.present?
  end

  def parse_detail(agent, page, vendor_asin, thread_num)
    outer_category = ''
    prime_category_text = page.xpath(".//th[contains(., 'Best Sellers Rank')]/following-sibling::td[1]/span/span").text.strip
    outer_category = prime_category_text[/\in.*?\(/].to_s.gsub('in', '').to_s.gsub('(', '').to_s.squish if prime_category_text.present?
    main_categ = page.xpath(".//li[@id='SalesRank']/a/..").text.strip.to_s.squish

    outer_category = main_categ[/\in.*?\(/].to_s.gsub('in', '').to_s.gsub('(', '').to_s.squish if outer_category.blank?
    breadcrum = page.xpath(".//div[@id = 'wayfinding-breadcrumbs_feature_div']//a").first
    outer_category = breadcrum.text.to_s.strip if breadcrum && outer_category.blank?

    outer_category_text = page.xpath(".//td[contains(., 'Best Sellers Rank')]/following-sibling::td[1]").text.strip
    outer_category = outer_category_text[/\in.*?\(/].to_s.gsub('in', '').to_s.gsub('(', '').to_s.squish if outer_category_text.present?
    product_description = page.xpath(".//div[@id='productDescription']/p").text.strip.gsub("\t", "").gsub("\n", "")
    product_description = "NO" if product_description.blank?
    puts "#{Time.now}, Thread: #{thread_num}, End Scrapeing"
    if (outer_category.present?) || (product_description.present?)
      outer_category = 'Kitchen & Dining' if outer_category == 'Kitchen & Dg'
      puts "#{Time.now}, Thread: #{thread_num}, Start adding to dataset"
      add_to_data_set({asin: vendor_asin.asin, outer_category: outer_category, notes: product_description})
    end

  end

  def add_to_data_set(data)
    @data_set_semaphore.synchronize {
      if @data_set.size >= 500
        Vendorasin.import(@columns, @data_set, validate: true, on_duplicate_key_update: [:outer_category, :notes])
        @data_set = [data]
      else
        @data_set << data
      end
    }
  end

  def get_available
    @search_key_semaphore.synchronize {
      puts "Remaining: AmazonProductDetail #{@_cached_records.count}"
      vendor_asin = @_cached_records.shift
      vendor_asin ? vendor_asin : false
    }
  end

  def get_available_file
    @file_semaphore.synchronize {
      file = FileUpload.joins(:entries).where(entries: {service_status: "4"}).where("progress <> 100").order("scraping_last_processed_at asc").distinct.first
      file ? file : false
    }
  end
end
