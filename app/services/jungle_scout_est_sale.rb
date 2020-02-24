class JungleScoutEstSale < BaseService

  def initialize(records_limit = 2000, proxy_usage = true)
    @proxy_index_semaphore = Mutex.new
    @search_key_semaphore = Mutex.new
    @data_set_semaphore = Mutex.new

    @file = FileUpload.processable.joins(:entries).where(entries: {service_status: 5}).where("progress <> 100").order("est_sale_last_processed_at asc").distinct.first
    return if @file.blank?

    @entries = @file.entries.where(service_status: 5).limit(records_limit)
    @_cached_records = Vendorasin.where(asin: @entries.reject_nil_asins.pluck(:asin)).where.not(outer_category: nil).to_a
    @thread_size = @_cached_records.count < 100 ? @_cached_records.count : (ActiveRecord::Base.connection_pool.size * 0.7).to_i

    @proxy_usage = proxy_usage
    @proxy_array = Proxy.order("user DESC, id ASC").all
    @proxy_count = @proxy_array.count
    @cur_proxy_index = 0
  end

  def start()
    return if @file.blank?
    puts "Proxy usage: #{@proxy_usage}"
    puts "Total proxies: #{@proxy_array.size}"

    @threads = []
    @data_set = []
    @columns = [:asin, :salespermonth]
    (0...@thread_size).each do |thread_cnt|
      @threads << Thread.new { do_scrap() }
    end
    @threads.each { |t| t.join }
    @data_set.each_slice(100).each do |data_set|
      Vendorasin.import(@columns, data_set, validate: true, on_duplicate_key_update: [:salespermonth])
    end
    update_entries_in_batches(@entries.ids, 6)
    @file.update(est_sale_last_processed_at: Time.now)
  rescue => ex
    puts ex.message
    puts ex.backtrace.join("\n")
    ExceptionNotifier.notify_exception(
      ex,
      data: { file_upload_id: @file.id, error: ex.message.first(200)}
    )
    @file.update(est_sale_last_processed_at: Time.now)
    puts "*********** Died ************"
  end

  def do_scrap
    agent = agent_object()

    while(vendor_asin = get_available())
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
      add_to_data_set({asin: vendor_asin.asin, salespermonth: sales_per_month})
    end
  end

  def add_to_data_set(data)
    @data_set_semaphore.synchronize {
      if @data_set.size >= 500
        Vendorasin.import(@columns, @data_set, validate: true, on_duplicate_key_update: [:salespermonth])
        @data_set = [data]
      else
        @data_set << data
      end
    }
  end

  def get_available
    @search_key_semaphore.synchronize {
      puts "Remaining: JungleScoutEstSale #{@_cached_records.count}"
      vendor_asin = @_cached_records.shift
      vendor_asin ? vendor_asin : false
    }
  end

end
