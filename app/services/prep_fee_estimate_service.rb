class PrepFeeEstimateService < BaseService

  def initialize(records_limit = 2000)
    @search_key_semaphore = Mutex.new
    @search_user_semaphore = Mutex.new
    @file = FileUpload.processable.joins(:entries).where(entries: {service_status: "7"}).where("progress <> 100").order("prep_details_last_processed_at asc").distinct.first
    return unless @file
    @entries = @file.entries.where(service_status: "7").limit(records_limit)

    @users = User.where(mws_key_valid: true).to_a
    @_cached_records = @entries.reject_nil_asins.to_a

    @user_count = @users.count
    @thread_size = @_cached_records.count < @user_count ? @_cached_records.count : @user_count
    @cur_user_index = 0
  end

  def start
    return if @file.blank?
    if !(@file.real_prep_fee)
      @entries.update_all(service_status: "8")
      @file.update(prep_details_last_processed_at: Time.now)
      return
    end
    @threads = []
    (0...@thread_size).each do |thread_cnt|
      @threads << Thread.new { do_scrap() }
    end
    @threads.each { |t| t.join }
    @entries.in_batches(of: 500).update_all(service_status: "8")
    @file.update(prep_details_last_processed_at: Time.now)
  rescue => ex
    puts ex.message
    puts ex.backtrace.join("\n")
    ExceptionNotifier.notify_exception(
      ex,
      data: { file_upload_id: @file.id, error: ex.message.first(200)}
    )
    @file.update(prep_details_last_processed_at: Time.now)
    puts "*********** Died ************"
  end

  def do_scrap()
    agent = get_available_user
    while(current_entries = get_available())
      next if current_entries.blank?
      retries = 0
      begin
        FetchPrepFeeEstimateService.new(agent, current_entries.map(&:asin)).get_data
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
      puts "Remaining: FeeEstimateParseService #{@_cached_records.count}"
      current_entries = @_cached_records.shift(50)
      current_entries.present? ? current_entries : false
    }
  end

  def get_available_user
    @search_user_semaphore.synchronize {
      agent = @users[get_user_index]
      agent.present? ? agent : User.set_user_for_client
    }
  end

end
