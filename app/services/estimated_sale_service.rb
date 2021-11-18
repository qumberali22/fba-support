class EstimatedSaleService < BaseService
  def initialize(ids, user, proxy_usage = true)
    @_cached_records = Vendorasin.where(id: ids).to_a

    @proxy_usage = proxy_usage
    @cur_proxy_index = 0
  end

  def sync_estimated_sale
    @_cached_records.each do |vendor_asin|
      # agent = agent_object()
      return nil if process_outer_category_query(vendor_asin).nil?
      # process_estimate_sale_query(agent, vendor_asin) Stopped for the time being
    end
  end

  def process_estimate_sale_query(agent, vendor_asin)
    headers = headers_hash
    outer_category = vendor_asin.outer_category.to_s.gsub(" ", "+").gsub("&", "%26").gsub(",", "%2C")
    url = "https://wsq14g5lpc.execute-api.us-east-1.amazonaws.com/prod/sales?rank=#{vendor_asin.salesrank}&category=#{outer_category}&store=us"
    result = send_request(agent, url, nil, headers, {max_tries: 3})
    import_sales_rank_for_asin(result, vendor_asin) if result.present?
  end


  def headers_hash
    {
      'authority' => 'wsq14g5lpc.execute-api.us-east-1.amazonaws.com',
      'method' => 'GET',
      'scheme' => 'https',
      'accept' => 'application/json, text/javascript, */*; q=0.01',
      'accept-encoding' => 'gzip, deflate, br',
      'accept-language' => 'en-GB,en;q=0.9',
      'origin' => 'https://www.junglescout.com',
      'referer' => 'https://www.junglescout.com/',
      'sec-fetch-dest' => 'blank',
      'sec-fetch-mode' => 'cors',
      'sec-fetch-site' => 'cross-site',
      'Date' => DateTime.now
    }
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
end
