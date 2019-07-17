class EstimatedFbaFeeService

  def initialize

  end

  def parse_report
    User.where(mws_key_valid: true).find_each do |user|
      user.mws_report_requests.readable_listed.where(report_type: '_GET_FBA_ESTIMATED_FBA_FEES_TXT_DATA_').each do |report|
        @client = MWS.reports(marketplace: user.mws_market_place_id,
          merchant_id: user.seller_id,
          aws_access_key_id: ENV['AWS_ACCESS_KEY_ID'],
          auth_token: user.mws_access_token,
          aws_secret_access_key: ENV['AWS_SECRET_ACCESS_KEY'])
        puts report.as_json
        begin
          response = @client.get_report(report.report_id).parse
          response.each do |row|
            row = row.to_h
            seller_sku = user.seller_skus.find_by(sku: row["sku"])
            if seller_sku
              seller_sku.update(my_price: row["your-price"].to_f,
                                expected_fullfillment_fee: row["expected-fulfillment-fee-per-unit"].to_f,
                                expected_order_handling_fee: row["estimated-order-handling-fee-per-order"].to_f,
                                expected_pick_pack_fee: row["estimated-pick-pack-fee-per-unit"].to_f,
                                expected_referral_fee: row["estimated-referral-fee-per-unit"].to_f,
                                expected_weight_handling_fee: row["estimated-weight-handling-fee-per-unit"].to_f)
              puts seller_sku.price.to_f, row["your-price"], row["expected-fulfillment-fee-per-unit"].to_f, row["estimated-order-handling-fee-per-order"].to_f, row["estimated-referral-fee-per-unit"].to_f, row["estimated-weight-handling-fee-per-unit"].to_f
              seller_sku.vendorasin.update(totalfbafee: row["estimated-fee-total"].to_f) if seller_sku.vendorasin.present?
            end
          end
        rescue => e
          puts e
        end
        report.update(report_read_status: "read")
      end
    end
  end

end
