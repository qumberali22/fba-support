class Api::V2::RepricerController < ActionController::API

  def strategies
    url = action_url + "strategies?per_page=#{params[:per_page] || 25}&page=#{params[:page] || 1}"
    url = url + "&user_id=#{params[:user_id]}" if params[:user_id]

    response = HTTParty.get(url)
    render json: {
      url: url,
      type: "list"
    }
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
    url = action_url + "strategies/#{params[:id]}"
    response = HTTParty.post(url, body: formatted_params)
    render json: {
      url: url,
      type: "update"
    }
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
    url = action_url + "products?per_page=#{params[:per_page] || 25}&page=#{params[:page] || 1}"
    url = url + "&user_id=#{params[:user_id]}" if params[:user_id]
    
    response = HTTParty.get(url)
    render json: {
      url: url,
      type: "list"
    }
  end

  def update_products
    url = action_url + "products" + formatted_params
    response = HTTParty.post(url, body: formatted_params)
    render json: {
      url: url,
      type: "update"
    }
  end

  def action_url
    Rails.env.development? ? "http://localhost:3300/local/" : "https://tq2ax3voy0.execute-api.us-west-2.amazonaws.com/prod/"
  end

  def formatted_params
    JSON.parse(params) rescue params
  end

end
