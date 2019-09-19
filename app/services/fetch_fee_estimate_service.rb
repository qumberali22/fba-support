class FetchFeeEstimateService
  def initialize(user, list)
    @user = user
    @list = list
    @client = set_client user
  end

  def get_data
    response_arr = []
    retries = 0
    @list.each_slice(10).each do |list_item|
      fee_params = []
      list_item.each_with_index do |asin, index|
        vendor_asin = Vendorasin.find_by(asin: asin)
        next if vendor_asin.nil?
        fee_param = {
          marketplace_id: ENV['MARKETPLACE_ID'],
          id_type: "ASIN",
          id_value: vendor_asin.asin,
          identifier: "request#{index}",
          price_to_estimate_fees: {
            listing_price: {
              currency_code: 'USD',
              amount: vendor_asin.buyboxprice.to_f
            },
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
        puts "**************************NOTICE ME******************************"
        puts "**************************NOTICE ME******************************"
        puts "**************************CAME IN resul******************************"
        puts "**************************NOTICE ME******************************"
        puts "**************************NOTICE ME******************************"
        puts "**************************NOTICE ME******************************"
        response = @client.get_my_fees_estimate(fee_params)
        percentage_remaining = (response.headers["x-mws-quota-remaining"].to_i.to_f / response.headers["x-mws-quota-max"].to_i.to_f * 100).to_i
        puts "-=-=-=-=-=-=-=- #{percentage_remaining} -=-=-=-=-=-=-=-=-=-=-=-=-"
        update_user_and_client if percentage_remaining <= 25
        result = response.parse

        if result['FeesEstimateResultList']['FeesEstimateResult']
          fees_estimates = [result['FeesEstimateResultList']['FeesEstimateResult']].flatten
          fees_estimates.each do |fee_estimate|
            if fee_estimate['Status'] == 'Success'
              total_fee = fee_estimate['FeesEstimate']['TotalFeesEstimate']['Amount']
              if fee_estimate['FeesEstimateIdentifier']['IdValue']
                vendor_asin = Vendorasin.find_or_create_by(asin: fee_estimate['FeesEstimateIdentifier']['IdValue'].to_s)
                vendor_asin.update(fbafee: total_fee.to_f)
                fee_details = [fee_estimate["FeesEstimate"]["FeeDetailList"]["FeeDetail"]].flatten
                fee_details.each do |fee_detail|
                  if fee_detail["FeeType"] == "ReferralFee"
                    commissionpct ||= (fee_detail["FeeAmount"]["Amount"].to_f / vendor_asin.buyboxprice.to_f) * 100
                    commissiionfee ||= fee_detail["FeeAmount"]["Amount"]
                    vendor_asin.update(commissionpct: commissionpct, commissiionfee: commissiionfee)
                  elsif fee_detail["FeeType"] == "VariableClosingFee"
                    variableclosingfee ||= fee_detail["FeeAmount"]["Amount"]
                    vendor_asin.update(variableclosingfee: variableclosingfee)
                  end
                end
              end
            end
          end
        end
      rescue => e
        puts "-=-=-=-=-=-=-=-=-=-=-=-=-=-", e, "-=-=-=-=-=-=-=-=-=-=-=-=-=-=-=-"
        @user.update(mws_key_valid: false) if e.message.include?("denied")

        retries += 1
        update_user_and_client
        retry if retries <=3
      end
    end
    return response_arr.flatten
  end

  private

  def update_user_and_client
    puts "I came here to update client and user"
    @user = User.set_user_for_client
    @client = set_client @user
    p "Going with #{@user.email}"
  end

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
