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

  def send_request(agent, uri, params = nil, headers = {}, optoins = {})
    tries = 0
    max_tries = 10
    page = nil?

    begin
      puts "#{Time.now}, Thread: #{optoins[:thread_num]}, Start Request"
      page = params.nil? ? agent.get(uri, [], nil, headers) : agent.post(uri, params, headers)
      puts "#{Time.now}, Thread: #{optoins[:thread_num]}, End Request"
      while (page.body.include? "re not a robot") && (tries < max_tries)
        puts "re not a robot"
        refresh_agent(agent)
        # change_proxy(agent) if @proxy_usage
        page = params.nil? ? agent.get(uri, [], nil, headers) : agent.post(uri, params, headers)
        tries += 1
      end
    rescue Mechanize::ResponseCodeError => ex
      puts  "Response error: HTTP #{ex.response_code} from #{uri}, proxy: #{agent.proxy_addr}"
      refresh_agent(agent)
      tries += 1
      if (tries < max_tries) && (ex.response_code.to_s != '404')
        # change_proxy(agent) if @proxy_usage

        retry
      end

    rescue StandardError => ex
      puts  "Message: #{ex.message} from #{uri}, proxy: #{agent.proxy_addr}"
      refresh_agent(agent)

      tries += 1
      if tries < max_tries
        # change_proxy(agent) if @proxy_usage
        retry
      end
    end
    page
  end

  def get_proxy_index
    @cur_proxy_index += 1
    @cur_proxy_index = 0 if @cur_proxy_index == @proxy_count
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
    @proxy_index_semaphore.synchronize do
      agent.set_proxy('zproxy.lum-superproxy.io', 22225, 'lum-customer-qbatch-zone-residential', 'sdt9v3altjio')
      # if @proxy_array[@cur_proxy_index]
      #   get_proxy_index()
      #   if @proxy_array[@cur_proxy_index].user
      #     agent.set_proxy(@proxy_array[@cur_proxy_index].ip, @proxy_array[@cur_proxy_index].port, @proxy_array[@cur_proxy_index].user, @proxy_array[@cur_proxy_index].password)
      #     puts "#{@proxy_array[@cur_proxy_index].ip}"
      #   else
      #     agent.set_proxy(@proxy_array[@cur_proxy_index].ip, @proxy_array[@cur_proxy_index].port)
      #   end
      # end
    end
  end

end
