class FetchFeeEstimateService
  def initialize(user, list_type, list)
    @user = user
    @list_type = list_type
    @list = list
    @client = set_client user
  end

  def get_data
    response_arr = []
    retries = 0
    @list.each_slice(5).each do |list_item|
      fee_params = []
      list_item.each_with_index do |asin, index|
        fee_param = {
          marketplace_id: ENV['MARKETPLACE_ID'],
          id_type: 'ASIN',
          id_value: asin,
          identifier: "request#{index}",
          price_to_estimate_fees: {
            # listing_price: {
            #   currency_code: 'USD',
            #   amount: asin.buyboxprice.to_f
            # },
            shipping: {
              currency_code: 'USD',
              amount: 0
            },
            points: {
              points_number: 0
            }
          }
        }
        fee_params << fee_param
      end
      begin
        response_arr << @client.get_my_fees_estimate(fee_params).parse
      rescue => e
        puts e
      end
    end
    return { type: "FetchCompetitivePricingDataService with #{@user.email}", data: response_arr.flatten}
  end

  private

  def set_client user
    merchant_id = user.try(:seller_id).try(:presence)
    mws_access_token = user.try(:mws_access_token).try(:presence)
    @client = MWS.products(
      merchant_id: merchant_id,
      aws_secret_access_key: ENV['AWS_SECRET_ACCESS_KEY'],
      marketplace: ENV['MARKETPLACE_ID'],
      aws_access_key_id: ENV['AWS_ACCESS_KEY_ID'],
      auth_token: mws_access_token)
  end

end
