class EstimateSale < BaseService

  def initialize(asins, thread_size = 20, proxy_usage = true)
    @thread_size = thread_size
    @proxy_index_semaphore = Mutex.new
    @search_key_semaphore = Mutex.new
    @_cached_records = Vendorasin.where(asin: asins).to_a

    @proxy_usage = proxy_usage
    @cur_proxy_index = 0
  end

  def start()
      puts "Proxy usage: #{@proxy_usage}"
      @threads = []
      (0...@thread_size).each do |thread_cnt|
        @threads << Thread.new { do_scrap() }
      end
      @threads.each { |t| t.join }
    rescue => e
      exception_printer(e)
  end

  def do_scrap
    # agent = agent_object()

    while(vendor_asin = get_available())
      next if vendor_asin.asin.blank?
      begin
        return nil if process_outer_category_query(vendor_asin).nil?
        # process_estimate_sale_query(agent, vendor_asin)
      rescue StandardError => e
        exception_printer(e)
      end
    end

    puts  "Scraper thread is finished."
    Thread.exit()
  end

  def process_estimate_sale_query(agent, vendor_asin)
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
      vendor_asin.update(salespermonth: sales_per_month)
    end
  end

  def process_outer_category_query(vendor_asin)
    outer_category = get_data(vendor_asin[:asin].squish)
    vendor_asin.update(outer_category: outer_category)
  end


  def get_data(asin, retries = 0)
    hash = User.set_client_and_user
    @user = hash[:user]
    client = hash[:client]
    categories = client.get_product_categories_for_asin(@user['mws_market_place_id'], asin)
    map_category(asin, check_response(categories))
  rescue StandardError => e
    retries += 1
    exception_printer(e)
    User.set_client_and_user
    @user = hash[:user]
    client = hash[:client]
    retry if e.message.include?('throttled') || e.message.include?('throttling')
    retry if retries <= 3
  end

  def check_response(response, response_arr = nil)
    percentage_remaining = (
      response.headers['x-mws-quota-remaining'].to_i.to_f / response.headers['x-mws-quota-max'].to_i * 100
    ).to_i
    update_user_and_client if percentage_remaining <= 25
    return response.parse if response_arr.nil?

    response_arr << response.parse
  end

  def map_category(asin, categories)
    return if categories.blank?

    return nil if categories['Error'].present?

    categories = [categories['Self']].flatten
    category = categories.first
    category_by_asin = {}
    category_by_asin[:browse_path_by_id], category_by_asin[:browse_path_by_name] = construct_ids_and_names(category)
    return if category_by_asin[:browse_path_by_name].blank?

    category_by_asin[:browse_path_by_name].split(' > ')[0]
  end

  def product_category_name(product_category)
    product_category['ProductCategoryName']
  end

  def product_category_id(product_category)
    product_category['ProductCategoryId']
  end

  def parent_category(category)
    category['Parent']
  end

  def construct_ids_and_names(node_object, parents_name_array = [], parents_id_array = [])
    unless product_category_name(node_object) == 'Categories'
      parents_id_array.unshift(product_category_id(node_object))
      parents_name_array.unshift(product_category_name(node_object))
    end
    if parent_category(node_object).present?
      return construct_ids_and_names(parent_category(node_object), parents_name_array, parents_id_array)
    end

    [parents_id_array.join(' > '), parents_name_array.join(' > ')]
  end

  def exception_printer(error)
    puts error.message
    puts error.backtrace.join("\n")
    puts '*********** Crashed ************'
  end

  def get_available
    @search_key_semaphore.synchronize {
      vendor_asin = @_cached_records.shift
      vendor_asin ? vendor_asin : false
    }
  end
end
