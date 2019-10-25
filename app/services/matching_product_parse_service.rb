class MatchingProductParseService < BaseService

  def initialize(thread_size = 1, proxy_usage = false)
    @thread_size = thread_size
    @proxy_index_semaphore = Mutex.new
    @search_key_semaphore = Mutex.new

    @file = FileUpload.joins(:entries).where(entries: {status: "in_progress"}).where.not("progress <> 100").order("matching_last_processed_at asc").distinct.first
    entries = @file.entries.where(status: "in_progress").limit(100)
    @users = User.where(mws_key_valid: true)
    @excluded_ids = []
    @_cached_records = entries.to_a
    @data_set = []

    @proxy_usage = proxy_usage
    @proxy_array = Proxy.order("user DESC, id ASC").all
    @proxy_count = @proxy_array.count
    @cur_proxy_index = 0
    @blocked_proxy_index_array = []
  end

  def start
    @threads = []
    (0...@thread_size).each do |thread_cnt|
      @threads << Thread.new { process_agent() }
    end

    @threads.each { |t| t.join }
  rescue => ex
    puts ex.message
    puts ex.backtrace.join("\n")
    puts "*********** Died ************"
  end


  def process_agent
    while(agent = get_available_agent())
      do_scrap(agent)
    end
  end

  def do_scrap(agent)
    while(current_entries = get_available())
      next if current_entries.blank?
      retries = 0
      begin
        entry_type = current_entries.first.id_type
        @data_set << FetchMatchingProductDataService(agent, entry_type, current_entries)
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
    @file.update(matching_last_processed_at: Time.now)
    SaveDataSetForEntriesService.new(@data_set).map_data
    Thread.exit()
  end

  def process_entries(current_entries)

    agent = User.set_user_for_client

  end

  def parse_data_set(agent, current_entries)

  end


  def get_available
    @search_key_semaphore.synchronize {
      puts "Remaining: #{@_cached_records.count}"
      current_entries = @_cached_records.shift(5)
      current_entries.present? ? current_entries : false
    }
  end

    def get_available_user
      @search_key_semaphore.synchronize {
        puts "Remaining: #{@_cached_records.count}"
        agent = @users.shift
        agent.present? ? agent : User.set_user_for_client
      }
    end

end
