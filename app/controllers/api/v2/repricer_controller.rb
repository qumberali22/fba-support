class Api::V2::RepricerController < ActionController::API

  def strategies
    request_url = request.original_fullpath
    query_params = request_url.split('/strategies')[1]

    url = action_url + "strategies/" + query_params

    begin
      response = HTTParty.get(url)

      if response['error']
        render json: {
          success: false,
          error: response['error']
        }
      else
        render json: {
          success: true,
          strategies: response['strategies'],
          total_records: response['total']
        }
      end
    rescue => e
      render json: {
        success: false,
        error: e.to_s
      }
    end
  end

  def create_strategy
    url = action_url + "strategies"
    response = HTTParty.post(url, body: formatted_params)
    render json: {
      url: url,
      type: "create"
    }
  end

  def update_strategy
    url = action_url  + "strategies/" + params[:id]

    begin
      response = HTTParty.patch(url, body: params[:repricer].to_json)

      if response['error']
        render json: {
          success: false,
          error: response['error']
        }
      else
        render json: {
          success: true,
          strategy: response['strategy']
        }
      end
    rescue => e
      render json: {
        success: false,
        error: e.to_s
      }
    end
  end

  def delete_strategy
    url = action_url + "strategies/#{params[:id]}"
    response = HTTParty.delete(url)
    render json: {
      url: url,
      type: "delete"
    }
  end

  def list_products
    request_url = request.original_fullpath
    query_params = request_url.split('/list_products')[1]

    url = action_url + "products/" + query_params

    begin
      response = HTTParty.get(url)

      if response['error']
        render json: {
          success: false,
          error: response['error']
        }
      else
        render json: {
          success: true,
          products: response['products'],
          total_records: response['total']
        }
      end
    rescue => e
      render json: {
        success: false,
        error: e.to_s
      }
    end
  end

  def update_product
    url = action_url  + "products/" + params[:id]

    begin
      response = HTTParty.patch(url, body: params[:repricer].to_json)

      if response['error']
        render json: {
          success: false,
          error: response['error']
        }
      else
        render json: {
          success: true,
          product: response['product']
        }
      end
    rescue => e
      render json: {
        success: false,
        error: e.to_s
      }
    end
  end

  def action_url
    Rails.env.development? ? "http://localhost:3300/local/" : "https://tq2ax3voy0.execute-api.us-west-2.amazonaws.com/prod/"
  end

  def formatted_params
    JSON.parse(params) rescue params
  end

end
