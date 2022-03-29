class SpApiService

  def initialize
  end

  def get_access_token(refresh_token)
    payload = {
      grant_type: 'refresh_token',
      client_id: ENV["CLIENT_ID"],
      refresh_token: refresh_token,
      client_secret: ENV["CLIENT_SECRET"],
    }
    headers = {'Content-Type': 'application/json'}
    begin
     response = HTTParty.post(ENV["AUTHENTICATION_URL"], body: payload.to_json, headers: headers)
     access_token = response["access_token"]
    rescue => e
      puts e.message
      access_token = nil
    end
  end

  def get_assume_role(region = 'us-east-1')
    result = Aws::STS::Client.new(
      region: region,
      credentials: Aws::Credentials.new(
        ENV["SP_ACCESS_KEY_ID"],
        ENV["SP_SECRET_ACCESS_KEY"])
    ).assume_role({
      role_arn: ENV["ROLE_ARN"],
      role_session_name: 'sp-api'
    })
    result[:credentials].to_h
  end

  def signed_request(endpoint, request_parameters, method, credentials, access_token)
    signer = Aws::Sigv4::Signer.new(
      service: 'execute-api',
      region: 'us-east-1',
      access_key_id: credentials[:access_key_id],
      secret_access_key: credentials[:secret_access_key],
      session_token: credentials[:session_token]
    )
    signature = signer.sign_request(
      http_method: method,
      url: "#{endpoint}?#{request_parameters}",
      headers: {
        'x-amz-access-token' => access_token
      })

    url = URI("#{endpoint}?#{request_parameters}")
    https = Net::HTTP.new(url.host, url.port)
    https.use_ssl = true
    request = Net::HTTP::Get.new(url)
    request.add_field 'x-amz-access-token', access_token
    request.add_field 'X-Amz-Date', signature.headers['x-amz-date']
    request.add_field "X-Amz-Security-Token", signature.headers["x-amz-security-token"]
    request.add_field 'x-amz-content-sha256', signature.headers['x-amz-content-sha256']
    request.add_field 'Authorization', signature.headers['authorization']
    response = https.request(request)
    JSON.parse(response.read_body)
  end

  def get_query_parameters(hash)
    hash.collect do |k,v|
      out = ""
      if v.kind_of?(Hash)
        v.each do |kk,vv|
          out += "#{k}.#{kk}=#{vv}"
        end
      else
        out += "#{k}=#{v}"
      end
      out
    end.join("&")
  end

  def grantless_access_token_payload
    { client_id: ENV["CLIENT_ID"],
      client_secret: ENV["CLIENT_SECRET"],
      grant_type: "client_credentials",
      scope: "sellingpartnerapi::migration" }
  end

  def refresh_token_payload(code)
    { client_id: ENV["CLIENT_ID"],
      client_secret: ENV["CLIENT_SECRET"],
      grant_type: "authorization_code",
      code: code }
  end

  def url_and_region_maping
    {
      "us-east-1": ENV["SP_API_BASE_URL_North_America_REGION"]
    }
  end
end