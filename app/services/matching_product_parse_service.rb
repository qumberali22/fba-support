class MatchingProductParseService < BaseService

  def initialize(records_limit = 2000)
    @search_key_semaphore = Mutex.new
    @search_user_semaphore = Mutex.new
    @data_set_semaphore = Mutex.new

    @file = FileUpload.processable.joins(:entries).where(entries: {service_status: 0}).where("progress <> 100").order("matching_last_processed_at asc").distinct.first
    return unless @file

    @entries = @file.entries.where(service_status: 0).limit(records_limit)

    @users = User.where(mws_key_valid: true).to_a
    @_cached_records = @entries.to_a
    @entry_type = @entries.first.id_type
    @user_count = @users.count
    @thread_size = @_cached_records.count < @user_count ? @_cached_records.count : (ActiveRecord::Base.connection_pool.size * 0.7).to_i
    @data_set = []
    @cur_user_index = 0
  end

  def start
    return if @file.blank?
    @threads = []
    (0...@thread_size).each do |thread_cnt|
      @threads << Thread.new { do_scrap() }
    end
    @threads.each { |t| t.join }
    SaveDataSetForEntriesService.new({"FetchMatchingProductDataService" => @data_set.flatten}, @file.id).map_data
    update_entries_in_batches(@entries.ids, 1)

    @file.update(matching_last_processed_at: Time.now)
  rescue => ex
    puts ex.message
    puts ex.backtrace.join("\n")
    ExceptionNotifier.notify_exception(
      ex,
      data: { file_upload_id: @file.id, error: ex.message.first(200)}
    )
    @file.update(matching_last_processed_at: Time.now)
    puts "*********** Died ************"
  end

  def do_scrap()
    agent = get_available_user
    while(current_entries = get_available())
      next if current_entries.blank?
      retries = 0
      begin
        data_set = FetchMatchingProductDataService.new(agent, @entry_type, current_entries.map(&:id_value)).get_data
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
    puts  "Scraper thread is finished."
    Thread.exit()
  end

  def get_available
    @search_key_semaphore.synchronize {
      puts "Remaining: FOR MatchingProductParseService #{@_cached_records.count}"
      current_entries = @_cached_records.shift(5)
      current_entries.present? ? current_entries : false
    }
  end

  def get_available_user
    @search_user_semaphore.synchronize {
      agent = @users[get_user_index]
      agent.present? ? agent : User.set_user_for_client
    }
  end

  def add_to_array(data)
    @data_set_semaphore.synchronize {
    if @data_set.size >= 100
      SaveDataSetForEntriesService.new({"FetchMatchingProductDataService" => @data_set.flatten}, @file.id).map_data
      @data_set = [data]
    else
      @data_set << data
    end
    }
  end

end
