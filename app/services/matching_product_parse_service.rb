class MatchingProductParseService < BaseService

  MAX_CONCURENT_FILES = 10

  def initialize(records_limit = 1000)
    @records_limit = records_limit
    @search_key_semaphore = Mutex.new
    @search_user_semaphore = Mutex.new

    @file_processed_index = 0
    @files = FileUpload.processable.joins(:entries).where(entries: {service_status: 0}).where("progress <> 100").order("matching_last_processed_at asc").distinct.limit(MAX_CONCURENT_FILES)
    return unless @files

    @entries = @files[@file_processed_index].entries.where(service_status: 0).limit(@records_limit)

    @users = User.where(mws_key_valid: true).to_a
    @_cached_records = @entries.to_a
    @user_count = @users.count
    @thread_size = current_pool_limit
    @cur_user_index = 0
  end

  def start
    return if @files.blank?
    @threads = []
    (0...@thread_size).each do |thread_cnt|
      @threads << Thread.new { do_scrap(thread_cnt) }
    end
    @threads.each { |t| t.join }

    # Moved to save data service
    # update_entries_in_batches(@entries.ids, 1)


  rescue => ex
    puts ex.message
    puts ex.backtrace.join("\n")
    ExceptionNotifier.notify_exception(
      ex,
      data: { error: ex.message.first(200)}
    )
    puts "*********** Died ************"
  end

  def do_scrap(thread_num = 0)
    user = get_available_user
    Thread.current[:thread_num] = thread_num
    Thread.current[:data_set] = []
    while(current_entries = get_available())
      next if current_entries.blank?
      retries = 0
      begin
        data_set = FetchMatchingProductDataService.new(user, current_entries.first.id_type, current_entries.map{ |e| [e.id_value, e.id] }.to_h).get_data
        # SaveDataSetForEntriesService.new({"FetchMatchingProductDataService" => [data_set].flatten}).map_data
        add_to_array(data_set)
      rescue StandardError => ex
        puts ex
        puts ex.backtrace.join("\n")
        puts "*********** Retry ************"
        retries += 1
        retry if retries <= 3
      end
    end

    SaveDataSetForEntriesService.new({"FetchMatchingProductDataService" => Thread.current[:data_set].flatten}).map_data
    puts  "Scraper thread is finished."
    Thread.exit()
  end

  def get_available
    @search_key_semaphore.synchronize {
      puts "Remaining: FOR MatchingProductParseService #{@_cached_records.count}"
      if @_cached_records.present?
       return @_cached_records.shift(5)
      else
        # We have to update a file if all entries are processed for the current iteration, so I added this block

        # Start
        processed_file = @files[@file_processed_index]
        processed_file.update(matching_last_processed_at: Time.now) if processed_file
        # End

        @file_processed_index += 1

        if @file_processed_index < MAX_CONCURENT_FILES
          @entries = @files[@file_processed_index].entries.where(service_status: 0).limit(@records_limit)
          @_cached_records = @entries.to_a
          return @_cached_records.shift(5)
        else
          return false
        end
      end
    }
  end

  def get_available_user
    @search_user_semaphore.synchronize {
      agent = @users[get_user_index]
      agent.present? ? agent : User.set_user_for_client
    }
  end

  def add_to_array(data)
    # This function is not working, we have hashes in data variable but nothing in Thread.current[:data_set]
    puts "Thread##{Thread.current[:thread_num]} : #{Thread.current[:data_set].flatten.size}"
    if Thread.current[:data_set].flatten.size >= 100
      SaveDataSetForEntriesService.new({"FetchMatchingProductDataService" => data.flatten}).map_data
      Thread.current[:data_set] = [data].flatten
    else
      Thread.current[:data_set] << data.flatten
    end
  end

end
