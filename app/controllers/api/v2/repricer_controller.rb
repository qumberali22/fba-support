class Api::V2::RepricerController < ActionController::API

  def strategies
    url = action_url + "strategies"
    render json: {
      url: url,
      type: "list"
    }
  end

  def create_strategy
    url = action_url + "strategies" + formatted_params
    render json: {
      url: url,
      type: "create"
    }
  end

  def update_strategy
    url = action_url + "strategies/#{params[:id]}" + formatted_params
    render json: {
      url: url,
      type: "update"
    }
  end

  def delete_strategy
    url = action_url + "strategies/#{params[:id]}"
    render json: {
      url: url,
      type: "delete"
    }
  end

  def list_products
    url = action_url + "products"
    render json: {
      url: url,
      type: "list"
    }
  end

  def update_products
    url = action_url + "products" + formatted_params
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
