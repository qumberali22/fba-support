class GetCategoryByAsinService
  def initialize(user, asin)
    @user = user
    @asin = asin
    @client = @user.set_client
  end

  def get_data
    retries = 0
    begin
      categories = @client.get_product_categories_for_asin(@user.mws_market_place_id, @asin)
      percentage_remaining = (categories.headers["x-mws-quota-remaining"].to_i.to_f / categories.headers["x-mws-quota-max"].to_i.to_f * 100).to_i
      update_user_and_client if percentage_remaining <= 25
      map_category(categories.parse)
    rescue => e
      retries += 1
      if e.message.include?("throttled")
        puts e.message
        sleep(3)
        retry
      elsif e.message.include?("invalid ASIN")
        return []
      else
        @user.update(mws_key_valid: false) if e.message.include?("denied") || e.message.include?("Missing required parameter")
        update_user_and_client
        retry if retries <=3
      end
    end
    {asin: @asin, outer_category: @outer_category_name}
  end

  def map_category(categories)
    return if (categories.blank?) || (categories["Self"].blank?)
    categories = categories["Self"]
    categories = categories.is_a?(Array) ? categories : [categories]
    base_service = BaseService.new
    categories.each do |product_category|
      category_by_asin = {}
      category_by_asin[:browse_path_by_id], category_by_asin[:browse_path_by_name] = construct_ids_and_names(product_category)
      if product_category_name(product_category) == 'Categories'
        category_by_asin[:browse_node_id] =  category_by_asin[:browse_path_by_id]
        category_by_asin[:browse_node_name] =  category_by_asin[:browse_path_by_name]
      else
        category_by_asin[:browse_node_id] = product_category_id(product_category)
        category_by_asin[:browse_node_name] = product_category_name(product_category)
      end

      category = Category.where(browse_node_name: category_by_asin.delete(:browse_node_name), browse_path_by_name: category_by_asin.delete(:browse_path_by_name)).first_or_create
      category.update(category_by_asin)
      set_parent_child_association(category)
    end
  end

  def set_parent_child_association(category)
    return if category.browse_path_by_name.blank?
    category_names = category.browse_path_by_name.split(" > ")
    @outer_category_name = category_names.first
    category_ids = category.browse_path_by_id.split(" > ")
    category_names.each do |category_name|
      index_number = category_names.index(category_name)
      category_path_by_name = category_names[0..index_number].join(" > ")
      category_path_by_id = category_ids[0..index_number].join(" > ")
      category_id = category_ids[index_number]
      category = Category.where(browse_node_name: category_name, browse_path_by_name: category_path_by_name).first_or_create
      category.update(browse_node_id: category_id, browse_path_by_id: category_path_by_id)
    end
  end

  def parent_category(category)
    category["Parent"]
  end

  def product_category_id(product_category)
    product_category["ProductCategoryId"]
  end

  def product_category_name(product_category)
    product_category["ProductCategoryName"]
  end

  def construct_name_parent_node_string(node_object, parents_array = [])
    parents_array.unshift(product_category_name(node_object))
    if parent_category(node_object).present?
      return construct_name_parent_node_string(parent_category(node_object), parents_array)
    else
      return parents_array.join(' > ')
    end
  end

  def construct_ids_and_names(node_object, parents_name_array = [], parents_id_array = [])
    unless product_category_name(node_object) == 'Categories'
      parents_id_array.unshift(product_category_id(node_object))
      parents_name_array.unshift(product_category_name(node_object))
    end
    if parent_category(node_object).present?
      return construct_ids_and_names(parent_category(node_object), parents_name_array, parents_id_array)
    else
      [parents_id_array.join(' > '), parents_name_array.join(' > ')]
    end
  end

  def update_user_and_client
    res = User.set_client_and_user
    @client = res[:client]
    @user = res[:user]
  end

end
