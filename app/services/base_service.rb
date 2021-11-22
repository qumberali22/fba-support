require 'mechanize'
require 'thread'
require 'user_agent'

class BaseService

  def agent_object
    agent = Mechanize.new
    agent.read_timeout = 3
    agent.open_timeout = 3
    agent.keep_alive = false
    agent.verify_mode = OpenSSL::SSL::VERIFY_NONE
    agent.user_agent = UserAgent.random
    agent.idle_timeout = 3
    agent.pluggable_parser.default = Mechanize::Page
    agent
  end

  def send_request(agent, uri, params = nil, headers = {}, options = {})
    tries = 0
    max_tries = 10
    max_tries = options[:max_tries] if options[:max_tries].present?
    page = nil?

    begin
      page = params.nil? ? agent.get(uri, [], nil, headers) : agent.post(uri, params, headers)
      while (page.body.include? "re not a robot") && (tries < max_tries)
        puts "re not a robot"
        refresh_agent(agent)
        change_proxy(agent) if @proxy_usage
        page = params.nil? ? agent.get(uri, [], nil, headers) : agent.post(uri, params, headers)
        tries += 1
      end
    rescue Mechanize::ResponseCodeError => ex
      puts  "Response error: HTTP #{ex.response_code} from #{uri}, proxy: #{agent.proxy_addr}"
      refresh_agent(agent)
      tries += 1
      if (tries < max_tries) && (ex.response_code.to_s != '404')
        change_proxy(agent) if @proxy_usage

        retry
      end

    rescue StandardError => ex
      puts  "Message: #{ex.message} from #{uri}, proxy: #{agent.proxy_addr}"
      refresh_agent(agent)

      tries += 1
      if tries < max_tries
        change_proxy(agent) if @proxy_usage
        retry
      end
    end
    page
  end

  def get_user_index
    @cur_user_index += 1
    @cur_user_index = 0 if @cur_user_index == @user_count
    @cur_user_index
  end

  def refresh_agent(agent)
    agent.cookie_jar.clear!
    agent.history.clear
    agent.user_agent = UserAgent.random
  end

  def change_proxy(agent)
    user_name = "lum-customer-c_c46d6753-zone-static-session-#{rand(999999)}"
    agent.set_proxy('zproxy.lum-superproxy.io', 22225, user_name, ENV["PROXY_PASS"])
  end


  def format_fields(member, data_hash, prefix_name)
    return if data_hash.blank?
    data_hash.each do |key, val|
      member[prefix_name + key] = val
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

  def update_entries_in_batches id_list, service_status
    id_list.each_slice(500).each do |ids|
      Entry.where(id: ids).update_all(service_status: service_status)
    end
  end

  def current_pool_limit
    (ActiveRecord::Base.connection_pool.size * 0.7).to_i
  end

	def error_mail(message, user)
		ActionMailer::Base.mail(
			from: "info@sales.support",
      to: "qumber.ali@qbatch.com",
      cc: ["hunaid.nawaz@qbatch.com"],
			subject: "Error in Backgound Jobs of #{user.email} at #{Time.now}",
			body: message
		).deliver_now
	end

end
