class FetchFeeEstimateService
  def initialize(user, list)
    @user = user
    @list = list
    @client = @user.set_client
  end

  def get_data
    response_arr = []
    @list.each_slice(5).each do |list_item|
      retries = 0
      fee_params = []
      list_item.each_with_index do |asin, index|
        vendor_asin = Vendorasin.find_by(asin: asin)
        next if vendor_asin.nil?
        fee_param = {
          marketplace_id: ENV['MARKETPLACE_ID'],
          id_type: "ASIN",
          id_value: vendor_asin.asin,
          identifier: "request#{index}",
          is_amazon_fulfilled: (vendor_asin.all_dimensions_present? && !(vendor_asin.all_dimensions_zero?)),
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
        percentage_remaining = (response.headers["x-mws-quota-remaining"].to_i.to_f / response.headers["x-mws-quota-max"].to_i.to_f * 100).to_i
        update_user_and_client if percentage_remaining <= 25
        result = response.parse
        if result['FeesEstimateResultList']['FeesEstimateResult']
          fees_estimates = [result['FeesEstimateResultList']['FeesEstimateResult']].flatten
          fees_estimates.each do |fee_estimate|
            if fee_estimate['Status'] == 'Success'
              if fee_estimate['FeesEstimateIdentifier']['IdValue']
                vendor_asin = Vendorasin.find_or_create_by(asin: fee_estimate['FeesEstimateIdentifier']['IdValue'].to_s, marketplace_id: 'ATVPDKIKX0DER')
                fee_details = [fee_estimate["FeesEstimate"]["FeeDetailList"]["FeeDetail"]].flatten
                fee_details.each do |fee_detail|
                  if fee_detail["FeeType"] == "ReferralFee"
                    commissionpct ||= (fee_detail["FeeAmount"]["Amount"].to_f / vendor_asin.buyboxprice.to_f) * 100
                    commissiionfee ||= fee_detail["FeeAmount"]["Amount"]
                    vendor_asin.update(commissionpct: commissionpct, commissiionfee: commissiionfee)
                  elsif fee_detail["FeeType"] == "VariableClosingFee"
                    variableclosingfee ||= fee_detail["FeeAmount"]["Amount"]
                    vendor_asin.update(variableclosingfee: variableclosingfee)
                  elsif fee_detail["FeeType"] == "FBAFees"
                    fba_fee ||= fee_detail["FeeAmount"]["Amount"]
                    vendor_asin.update(fbafee: fba_fee)
                  end
                end
                if vendor_asin.fbafee.to_f == 0.0
                  vendor_asin.update(fbafee: vendor_asin.fba_fee_by_item)
                end
              end
            elsif fee_estimate['Status'] == 'ClientError'
              vendor_asin = Vendorasin.find_or_create_by(asin: fee_estimate['FeesEstimateIdentifier']['IdValue'].to_s, marketplace_id: 'ATVPDKIKX0DER')
              if fee_estimate["Error"]["Message"].include?("client-side error")
                vendor_asin.update(fbafee: vendor_asin.fba_fee_by_item)
              end
            end
          end
        end
      rescue => e
        retries += 1
        if e.message.include?("throttling")
          puts e.message
          sleep(3)
          retry
        else
          @user.update(mws_key_valid: false) if e.message.include?("denied") || e.message.include?("Missing required parameter")
          update_user_and_client
          retry if retries <=3
        end
      end
    end
  end

  private

  def update_user_and_client
    res = User.set_client_and_user
    @client = res[:client]
    @user = res[:user]
  end

end
