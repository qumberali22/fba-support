class GetCategoryParseService < BaseService

  def initialize(records_limit = 2000)
    @search_key_semaphore = Mutex.new
    @search_user_semaphore = Mutex.new
    @data_set_semaphore = Mutex.new
    @file = FileUpload.processable.joins(:entries).where(entries: {service_status: 4}).order("outer_category_last_processed_at asc").distinct.first
    return unless @file
    @entries = @file.entries.where(service_status: 4).limit(records_limit)
    asins = @entries.where.not(asin: nil).pluck(:asin)

    @_cached_records = Vendorasin.where(asin: asins).where("outer_category IS NULL OR outer_category = ''").to_a

    @users = User.where(mws_key_valid: true).to_a
    @thread_count = (@users.count/2).to_i
    @thread_size = @_cached_records.count < @thread_count ? @_cached_records.count : @thread_count
    @data_set = []
    @cur_user_index = (@thread_size + 1)
  end

  def start
    return if @file.blank?
    @threads = []
    @columns = %i[asin marketplace_id outer_category]
    (0...@thread_size).each do
      @threads << Thread.new { do_scrap }
    end
    @threads.each { |t| t.join }
    Vendorasin.import(@columns, @data_set, validate: true, on_duplicate_key_update: [:outer_category])
    update_entries_in_batches(@entries.ids, 5)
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
    user = get_available_user
    while(vendor_asin = get_available())
      next if vendor_asin.asin.blank?
      retries = 0
      begin
        data_set = get_data(user, vendor_asin.asin)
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

  def get_data(user, asin)
    retries = 0
    begin
      categories = user.set_client.get_product_categories_for_asin(user.mws_market_place_id, asin)
      percentage_remaining = (categories.headers["x-mws-quota-remaining"].to_i.to_f / categories.headers["x-mws-quota-max"].to_i.to_f * 100).to_i
      user = get_available_user if percentage_remaining <= 25
      outer_category_name = map_category(categories.parse)
    rescue => e
      retries += 1
      if e.message.include?("throttled")
        user = get_available_user
        retry
      elsif e.message.include?("invalid ASIN")

      else
        user.update(mws_key_valid: false) if e.message.include?("denied") || e.message.include?("Missing required parameter")
        user = get_available_user
        retry if retries <=3
      end
    end
    { asin: asin, marketplace_id: 'ATVPDKIKX0DER', outer_category: outer_category_name }
  end

  def map_category(categories)
    return if (categories.blank?) || (categories["Self"].blank?)
    categories = categories["Self"]
    categories = categories.is_a?(Array) ? categories : [categories]
    product_category = categories.first
    category_by_asin = {}
    category_by_asin[:browse_path_by_id], category_by_asin[:browse_path_by_name] = construct_ids_and_names(product_category)
    return if category_by_asin[:browse_path_by_name].blank?
    category_by_asin[:browse_path_by_name].split(" > ")[0]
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
      user = @users[get_user_index]
      user.present? ? user : User.set_user_for_client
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
