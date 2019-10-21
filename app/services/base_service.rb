require 'mechanize'
require 'thread'
require 'user_agent'

class BaseService

  def agent_object
    agent = Mechanize.new
    agent.read_timeout = 5
    agent.open_timeout = 5
    agent.keep_alive = false
    agent.verify_mode = OpenSSL::SSL::VERIFY_NONE
    agent.user_agent = UserAgent.random
    agent.idle_timeout = 5
    agent.pluggable_parser.default = Mechanize::Page

    agent
  end

  def send_request(agent, uri, params = nil, headers = {}, optoins = {})
    tries = 0
    max_tries = 10
    page = nil?
    agent.cookie_jar.clear!
    agent.history.clear
    agent.user_agent = UserAgent.random

    begin
      page = params.nil? ? agent.get(uri, [], nil, headers) : agent.post(uri, params, headers)

      while (page.body.include? "re not a robot") && (tries < max_tries)
        agent.cookie_jar.clear!
        agent.history.clear
        agent.user_agent = UserAgent.random
        change_proxy(agent) if @proxy_usage
        page = params.nil? ? agent.get(uri) : agent.post(uri, params, headers)
        tries += 1
      end
    rescue Mechanize::ResponseCodeError => ex
      puts  "Response error: HTTP #{ex.response_code} from #{uri}, proxy: #{agent.proxy_addr}"

      tries += 1
      if (tries < max_tries) && (ex.response_code.to_s != '404')
        change_proxy(agent) if @proxy_usage
        retry
      end

      if ex.response_code.to_s == '404'
        remove_asin_from_list(uri.split('/').last)
      end
    rescue StandardError => ex
      puts  "Message: #{ex.message} from #{uri}, proxy: #{agent.proxy_addr}"


      tries += 1
      if tries < max_tries
        change_proxy(agent) if @proxy_usage
        retry
      end
    end
    page
  end

  def get_proxy_index
    while (true)
      @cur_proxy_index += 1
      @cur_proxy_index = 0 if @cur_proxy_index == @proxy_count

      break unless @blocked_proxy_index_array.include?(@proxy_array[@cur_proxy_index].ip)
    end
  end

  def change_proxy(agent)
    @proxy_index_semaphore.synchronize do
      if @proxy_array[@cur_proxy_index]
        get_proxy_index()
        if @proxy_array[@cur_proxy_index].user
          agent.set_proxy(@proxy_array[@cur_proxy_index].ip, @proxy_array[@cur_proxy_index].port, @proxy_array[@cur_proxy_index].user, @proxy_array[@cur_proxy_index].password)
        else
          agent.set_proxy(@proxy_array[@cur_proxy_index].ip, @proxy_array[@cur_proxy_index].port)
        end
      end
    end
  end

  def remove_asin_from_list(asin)
    @not_found_semaphore.synchronize {
      @asins.delete(asin)
    }
  end

end
