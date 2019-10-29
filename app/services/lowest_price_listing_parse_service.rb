class LowestPriceListingParseService < BaseService

  def initialize(thread_size = 30, proxy_usage = false)
    @thread_size = thread_size
    @proxy_index_semaphore = Mutex.new
    @search_key_semaphore = Mutex.new
    @search_user_semaphore = Mutex.new
    @data_set_semaphore = Mutex.new
    @file = FileUpload.joins(:entries).where(entries: {service_status: "2"}).where("progress <> 100").order("lowest_price_last_processed_at asc").distinct.first
    return unless @file
    @entries = @file.entries.where(service_status: "2").limit(5000)

    @users = User.where(mws_key_valid: true).to_a
    @excluded_ids = []
    @_cached_records = @entries.reject_nil_asins.to_a
    @data_set = []
  end

  def start
    return if @file.blank? || @_cached_records.count == 0
    @threads = []
    (0...@thread_size).each do |thread_cnt|
      @threads << Thread.new { do_scrap() }
    end
    @threads.each { |t| t.join }
    @entries.update_all(service_status: '3')
    @file.update(lowest_price_last_processed_at: Time.now)
    SaveDataSetForEntriesService.new({"FetchLowestPriceListingService" => @data_set.flatten}).map_data
  rescue => ex
    puts ex.message
    puts ex.backtrace.join("\n")
    puts "*********** Died ************"
  end

  def do_scrap()
    agent = get_available_user
    while(current_entries = get_available())
      next if current_entries.blank?
      retries = 0
      begin
        entry_type = current_entries.first.id_type
        data_set = FetchLowestPriceListingService.new(agent, current_entries.map(&:asin)).get_data
        add_to_array(data_set)
      rescue StandardError => ex
        puts ex
        puts ex.backtrace.join("\n")
        puts "*********** Retry ************"
        retries += 1
        retry if retries <= 3
      end
    end
    puts  "Scraper thread is finished."
    Thread.exit()
  end

  def get_available
    @search_key_semaphore.synchronize {
      puts "Remaining: #{@_cached_records.count}"
      current_entries = @_cached_records.shift(5)
      current_entries.present? ? current_entries : false
    }
  end

  def get_available_user
    @search_user_semaphore.synchronize {
      puts "Remaining: LowestPriceListingParseService #{@_cached_records.count}"
      agent = @users.shift
      agent.present? ? agent : User.set_user_for_client
    }
  end

  def add_to_array(data)
    @data_set_semaphore.synchronize {
      @data_set << data
    }
  end

end
