class RefreshFessService
  def initialize(user, list)
    @user = user
    @list = list
    @client = @user.set_client
  end

  def sync_fees
    fee_params = create_params_hash_for_fees
    retries = 0
    begin
      response = @client.get_my_fees_estimate(fee_params)
      result = response.parse
      columns = [:id, :commissionpct, :commissiionfee, :variableclosingfee, :fbafee, :last_refresh_date_for_fees]
      vendorasins_records = []
      if result['FeesEstimateResultList']['FeesEstimateResult']
        fees_estimates = [result['FeesEstimateResultList']['FeesEstimateResult']].flatten
        fees_estimates.each do |fee_estimate|
          if fee_estimate['Status'] == 'Success' && fee_estimate['FeesEstimateIdentifier']['IdValue']
            vendor_asin = Vendorasin.find_by(asin: fee_estimate['FeesEstimateIdentifier']['IdValue'].to_s)
            next if vendor_asin.blank?

            asin_record = {id: vendor_asin.id, commissionpct: 0, commissiionfee: 0, variableclosingfee: 0, fbafee: 0, last_refresh_date_for_fees: nil }
            fee_details = [fee_estimate["FeesEstimate"]["FeeDetailList"]["FeeDetail"]].flatten
            fee_details.each do |fee_detail|
              if fee_detail["FeeType"] == "ReferralFee"
                price  = vendor_asin.buyboxprice.to_f.zero? ? @list.find{|hash| hash[:asin] == vendor_asin.asin}.try(:[], :price) : vendor_asin.buyboxprice.to_f
                asin_record[:commissionpct] = (fee_detail["FeeAmount"]["Amount"].to_f / price.to_f) * 100
                asin_record[:commissiionfee] = fee_detail["FeeAmount"]["Amount"].to_f
              elsif fee_detail["FeeType"] == "VariableClosingFee"
                asin_record[:variableclosingfee] = fee_detail["FeeAmount"]["Amount"].to_f
              else
                asin_record[:fbafee] += fee_detail["FeeAmount"]["Amount"].to_f
              end
            end
            asin_record[:last_refresh_date_for_fees] = DateTime.current
            vendorasins_records << asin_record
          end
        end
        Vendorasin.import(columns, vendorasins_records, on_duplicate_key_update: [:commissionpct, :commissiionfee, :variableclosingfee, :fbafee, :last_refresh_date_for_fees])
        puts "Vendorasins Update Successfully!!!!!!!!!!!!"
      end
    rescue => e
      retries += 1
      if e.message.include?("throttled")
        puts e.message
        sleep(2)
        retry if retries <= 3
      end
    end
  end


  private

  def create_params_hash_for_fees
    fee_params = []
    @list.each_with_index do |hash, index|
      vendorasin = Vendorasin.find_by(asin: hash[:asin])
      next if vendorasin.nil?
      fee_param = {
        marketplace_id: ENV['MARKETPLACE_ID'],
        id_type: "ASIN",
        id_value: vendorasin.asin,
        identifier: "request#{index}",
        is_amazon_fulfilled: (vendorasin.all_dimensions_present? && !(vendorasin.all_dimensions_zero?)),
        price_to_estimate_fees: {
          listing_price: {
            currency_code: 'USD',
            amount: vendorasin.buyboxprice.to_f.zero? ? hash[:price].to_f : vendorasin.buyboxprice.to_f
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
    fee_params
  end

end
