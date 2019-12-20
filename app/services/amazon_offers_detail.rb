class AmazonOffersDetail  < BaseService
  BASE_URL = 'https://www.amazon.com/gp/offer-listing/'

  def initialize(records_limit = 5000, proxy_usage = true)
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
      entries = file.entries.where(service_status: '5').limit(@records_limit)
      @_cached_records = Vendorasin.where(asin: entries.reject_nil_asins.pluck(:asin)).to_a

      thread_size = @_cached_records.count < 100 ? @_cached_records.count : 100
      begin
        threads = []
        @data_set = []
        @columns = [:asin, :amazon_selling]
        (0...thread_size).each_with_index do |thread_cnt|
          threads << Thread.new { do_scrap() }
        end

        threads.each { |t| t.join }
        Vendorasin.import(@columns, @data_set, validate: true, on_duplicate_key_update: [:amazon_selling])
        entries.update_all(service_status: '6')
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

  def do_scrap()
    agent = agent_object()
    change_proxy(agent) if @proxy_usage
    while(vendor_asin = get_available())
      next if vendor_asin.asin.blank?
      begin
        process_query(agent, vendor_asin)
      rescue StandardError => ex
        puts ex
        puts ex.backtrace.join("\n")
        puts "*********** Retry ************"
      end
    end

    puts  "Scraper thread is finished."
    Thread.exit()
  end

  def process_query(agent, vendor_asin)
    url = BASE_URL + vendor_asin.asin
    offers_page = send_request(agent, url)
    parse_detail(agent, offers_page, vendor_asin) if offers_page.present?
  end

  def parse_detail(agent, offers_page, vendor_asin)
    add_to_data_set({asin: vendor_asin.asin, amazon_selling: offers_page.xpath("//img[@alt='Amazon.com']").size > 0})
  end

  def add_to_data_set(data)
    @data_set_semaphore.synchronize {
      if @data_set.size >= 500
        Vendorasin.import(@columns, @data_set, validate: true, on_duplicate_key_update: [:amazon_selling])
        @data_set = [data]
      else
        puts data
        @data_set << data
      end
    }
  end

  def get_available
    @search_key_semaphore.synchronize {
      puts "Remaining: AmazonOffersDetail #{@_cached_records.count}"
      vendor_asin = @_cached_records.shift
      vendor_asin ? vendor_asin : false
    }
  end

  def get_available_file
    @file_semaphore.synchronize {
      file = FileUpload.processable.joins(:entries).where(entries: {service_status: "5"}).where("progress <> 100").order("scraping_last_processed_at asc").distinct.first
      file ? file : false
    }
  end

end
