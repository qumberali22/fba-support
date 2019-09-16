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
        response = @client.get_my_fees_estimate(fee_params)
        quota_remaining = response.headers["x-mws-quota-remaining"].to_i
        total_quota = response.headers["x-mws-quota-max"].to_i
        percentage_remaining = (quota_remaining.to_f / total_quota.to_f * 100).to_i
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
                    puts "COMMISSION FEE #{fee_detail["FeeAmount"]["Amount"]}"
                    puts "COMMISSION %age = #{(fee_detail["FeeAmount"]["Amount"].to_f / vendor_asin.buyboxprice.to_f) * 100 }"
                  elsif fee_detail["FeeType"] == "VariableClosingFee"
                    variableclosingfee ||= fee_detail["FeeAmount"]["Amount"]
                    vendor_asin.update(variableclosingfee: variableclosingfee)
                    puts "VARIABLE CLOSING FEE #{fee_detail["FeeAmount"]["Amount"]}"
                  else
                    puts "-=-=-=-=-=-=-=- #{fee_detail["FeeType"]} #{fee_detail["FeeAmount"]["Amount"]} -=-=-=-=-=-=-=-=-=-"
                  end
                end
              end
            end
          end
        end
      rescue => e
        puts e
      end
    end
    return response_arr.flatten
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
