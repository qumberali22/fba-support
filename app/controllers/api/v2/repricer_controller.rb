class Api::V2::RepricerController < ActionController::API
  before_action :authenticate_user!

  def strategies
    query_params = request_url.split('/strategies')[1]
    url = action_url + "strategies/" + query_params

    begin
      response = HTTParty.get(url)

      if response['error']
        response =  {
          success: false,
          error: response['error']
        }
      else
        response =  {
          success: true,
          strategies: response['strategies'],
          total_records: response['total']
        }
      end
    rescue => e
      response = {
        success: false,
        error: e.to_s
      }
    end
    render json: response
  end

  def get_strategy
    query_params = request_url.split('/get_strategy')[1]
    url = action_url + "get_strategy/" + query_params
    begin
      response = HTTParty.get(url)
      if response['error']
        response =  {
          success: false,
          error: response['error']
        }
      else
        response = {
          success: true,
          strategy: response['strategy']
        }
      end
    rescue => e
      response = {
        success: false,
        error: e.to_s
      }
    end
    render json: response
  end

  def get_product
    query_params = request_url.split('/get_product')[1]
    url = action_url + "get_product/" + query_params
    begin
      response = HTTParty.get(url)
      if response['error']
        response =  {
          success: false,
          error: response['error']
        }
      else
        response = {
          success: true,
          product: response['product'],
        }
      end
    rescue => e
      response = {
        success: false,
        error: e.to_s
      }
    end
    render json: response
  end

  def get_strategies
    query_params = request_url.split('/get_strategies')[1]
    url = action_url + "get_strategies/" + query_params

    begin
      response = HTTParty.get(url)

      if response['error']
        response =  {
          success: false,
          error: response['error']
        }
      else
        response =  {
          success: true,
          strategies: response['strategies']
        }
      end
    rescue => e
      response = {
        success: false,
        error: e.to_s
      }
    end
    render json: response
  end

  def create_strategy
    url = action_url + "strategies"
    begin
      response = HTTParty.post(url, body: params[:strategy])

      if response['error']
        response =  {
          success: false,
          error: response['error']
        }
      else
        response =  {
          success: true,
          strategy: response['strategy'],
        }
      end
    rescue => e
      response = {
        success: false,
        error: e.to_s
      }
    end
    render json: response
  end

  def update_strategy
    url = action_url  + "strategies/" + params[:id]

    begin
      response = HTTParty.patch(url, body: params[:strategy])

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

  def sync_updated_cost_price
    url = action_url  + "sync-updated-cost-price/" + params[:id]

    begin
      response = HTTParty.patch(url, body: params[:product])

      if response['error']
        render json: {
          success: false,
          error: response['error']
        }
      else
        render json: {
          success: true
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
    url = action_url  + "strategies/" + params[:id]

    begin
      response = HTTParty.delete(url)

      if response['error']
        render json: {
          success: false,
          error: response['error']
        }
      else
        render json: {
          success: true,
          strategyId: response['id']
        }
      end
    rescue => e
      render json: {
        success: false,
        error: e.to_s
      }
    end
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
          total_records: response['total'],
          strategies: response['strategies'],
          allExistingProducts: response['allExistingProducts']
        }
      end
    rescue => e
      render json: {
        success: false,
        error: e.to_s
      }
    end
  end

  def get_daily_histories
    request_url = request.original_fullpath
    query_params = request_url.split('/get_daily_histories')[1]

    url = action_url + "dashboard/get-daily-histories" + query_params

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
          dailyHistories: response['dailyHistories']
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
      response = HTTParty.patch(url, body: params[:product].to_json)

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

  def update_product_with_sellersku
    url = action_url  + "products/update_with_sku/" + params[:id]
    begin
      response = HTTParty.patch(url, body: params[:product].to_json)

      if response['error']
        render json: {
          success: false,
          error: response['error']
        }
      else
        render json: {
          success: true,
        }
      end
    rescue => e
      render json: {
        success: false,
        error: e.to_s
      }
    end
  end

  def bulk_update_products
    url = action_url  + "products/bulk-update"
    begin
      response = HTTParty.post(url, body: params[:bulk])

      if response['error']
        render json: {
          success: false,
          error: response['error']
        }
      else
        render json: {
          success: true
        }
      end
    rescue => e
      render json: {
        success: false,
        error: e.to_s
      }
    end
  end

  def get_repricer_status
    request_url = request.original_fullpath
    query_params = request_url.split('/get_repricer_status')[1]

    url = action_url + "users/repricer-status/" + query_params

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
          user: response['user']
        }
      end
    rescue => e
      render json: {
        success: false,
        error: e.to_s
      }
    end
  end

  def is_data_synced
    request_url = request.original_fullpath
    query_params = request_url.split('/is_data_synced')[1]

    url = action_url + "users/is-data-synced/" + query_params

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
          dataSynced: response['dataSynced']
        }
      end
    rescue => e
      render json: {
        success: false,
        error: e.to_s
      }
    end
  end

  def subscribe_repricer
    url = action_url  + "users/subscribe-to-repricer"
    begin
      params[:user][:mws] = {
        authToken: current_user.mws_access_token,
        marketplaceId: current_user.mws_market_place_id,
        sellerId: current_user.seller_id
      }
      response = HTTParty.post(url, body: params[:user].to_json)
      if response['error']
        render json: {
          success: false,
          error: response['error']
        }
      else
        render json: {
          success: true,
          user: response['user']
        }
      end
    rescue => e
      render json: {
        success: false,
        error: e.to_s
      }
    end
  end

  def set_repricer_mode
    url = action_url  + "users/set-repricer-mode"
    begin
      response = HTTParty.post(url, body: params[:repricer])
      if response['error']
        render json: {
          success: false,
          error: response['error']
        }
      else
        render json: {
          success: true,
          user: response['user']
        }
      end
    rescue => e
      render json: {
        success: false,
        error: e.to_s
      }
    end
  end

  def assign_strategy
    url = action_url  + "products/assign-strategy"
    begin
      response = HTTParty.post(url, body: params[:repricer])
      if response['error']
        render json: {
          success: false,
          error: response['error']
        }
      else
        render json: {
          success: true,
          user: response['user']
        }
      end
    rescue => e
      render json: {
        success: false,
        error: e.to_s
      }
    end
  end

  def unsubscribe_repricer
    url = action_url  + "users/unsubscribe-to-repricer/" + params[:id]

    begin
      response = HTTParty.delete(url)

      if response['error']
        render json: {
          success: false,
          error: response['error']
        }
      else
        render json: {
          success: true,
          userId: response['userId']
        }
      end
    rescue => e
      render json: {
        success: false,
        error: e.to_s
      }
    end
  end

  def list_price_history
    request_url = request.original_fullpath
    query_params = request_url.split('/list_price_history')[1]

    url = action_url + "list_price_history/" + query_params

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
          priceHistories: response['priceHistoryList'],
          totalRecords: response['histories']
        }
      end
    rescue => e
      render json: {
        success: false,
        error: e.to_s
      }
    end
  end

  def product_details_graph
    request_url = request.original_fullpath
    query_params = request_url.split('?')[1]

    url = action_url + "product/user/" + params[:user_id] + "/seller-sku/" + params[:seller_sku] + "?" + query_params;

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
          priceHistories: response['priceHistories']
        }
      end
    rescue => e
      render json: {
        success: false,
        error: e.to_s
      }
    end
  end

  def assign_default_strategy
    request_url = request.original_fullpath
    query_params = request_url.split('?')[1]
    url = action_url + "default-strategy/" + params[:strategy_id] + "/user/" + params[:user_id] + "?" + query_params

    begin
      response = HTTParty.put(url)

      if response['error']
        render json: {
          success: false,
          message: response['error']
        },
        :status => 400
      else
        render json: {
          success: true,
          message: response['message']
        },
        :status => 200
      end
    rescue => e
      render json: {
        success: false,
        error: e.to_s
      }
    end
  end

  def all_product_stats
    request_url = request.original_fullpath
    url = action_url + "product/user/" + params[:user_id] + "/stats"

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
          totalProducts:    response['totalProducts'],
          totalSkusReprice: response['totalSkusReprice'],
          minMaxRequired:   response['minMaxRequired'],
          atMin:            response['atMin'],
          atMax:            response['atMax'],
          atLowest:         response['atLowest'],
          atBest:           response['atBest'],
          errors:           response['errors'],
        }
      end
    rescue => e
      render json: {
        success: false,
        error: e.to_s
      }
    end
  end

  private

  def request_url
    request.original_fullpath
  end

  def action_url
    ENV["REPRICER_BASE_URL"]
  end

  def formatted_params
    JSON.parse(params) rescue params
  end

  def repricer_params
    params[:repricer].to_json
  end

end
