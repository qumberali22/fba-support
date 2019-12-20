class GetCategoryParseService < BaseService

  def initialize(records_limit = 2000)
    @search_key_semaphore = Mutex.new
    @search_user_semaphore = Mutex.new
    @data_set_semaphore = Mutex.new
    @file = FileUpload.processable.joins(:entries).where(entries: {service_status: "4"}).order("outer_category_last_processed_at asc").distinct.first
    return unless @file
    entries = @file.entries.where(service_status: "4").limit(records_limit)
    asins = entries.where.not(asin: nil).pluck(:asin)
    @ids = entries.ids
    # entries.update_all(service_status: "4.5")

    @_cached_records = Vendorasin.where(asin: asins).where("outer_category IS NULL OR outer_category = ''").to_a

    @users = User.where(mws_key_valid: true).to_a
    @user_count = @users.count
    @thread_size = @_cached_records.count < 60 ? @_cached_records.count : 60
    @data_set = []
    @cur_user_index = 0
  end

  def start
    return if @file.blank?
    @threads = []
    @columns = [:asin, :outer_category]
    (0...@thread_size).each do |thread_cnt|
      @threads << Thread.new { do_scrap() }
    end
    @threads.each { |t| t.join }
    Entry.where(id: @ids).update_all(service_status: '5')
    Vendorasin.import(@columns, @data_set, validate: true, on_duplicate_key_update: [:outer_category])
    @file.update(outer_category_last_processed_at: Time.now)
  rescue => ex
    puts ex.message
    puts ex.backtrace.join("\n")
    ExceptionNotifier.notify_exception(
      ex,
      data: { file_upload_id: @file.id, error: ex.message.first(200)}
    )
    @file.update(outer_category_last_processed_at: Time.now)
    puts "*********** Died ************"
  end

  def do_scrap()
    agent = get_available_user
    while(vendor_asin = get_available())
      next if vendor_asin.asin.blank?
      retries = 0
      begin
        data_set = GetCategoryByAsinService.new(agent, vendor_asin.asin).get_data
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
      vendor_asin = @_cached_records.shift
      vendor_asin.present? ? vendor_asin : false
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
    if @data_set.size >= 500
      Vendorasin.import(@columns, @data_set, validate: true, on_duplicate_key_update: [:outer_category])
      @data_set = [data]
    else
      @data_set << data
    end
    }
  end

end
