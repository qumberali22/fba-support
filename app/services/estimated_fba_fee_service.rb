class EstimatedFbaFeeService

  def initialize

  end

  def parse_report
    User.joins(:qb_subscriptions).where("last_sign_in_at >= ?", FiltersService.loged_in_expected_time.beginning_of_day).where(mws_key_valid: true).find_each do |user|
      user.mws_report_requests.readable_listed.where(report_type: '_GET_FBA_ESTIMATED_FBA_FEES_TXT_DATA_').each do |report|
        @client = MWS.reports(marketplace: user.mws_market_place_id,
          merchant_id: user.seller_id.to_s.upcase,
          aws_access_key_id: ENV['AWS_ACCESS_KEY_ID'],
          auth_token: user.mws_access_token,
          aws_secret_access_key: ENV['AWS_SECRET_ACCESS_KEY'])
        begin
          response = @client.get_report(report.report_id).parse
          seller_skus_records = []
          columns = [:id, :my_price, :total_fba_fee, :expected_fullfillment_fee, :expected_order_handling_fee, :expected_pick_pack_fee, :expected_referral_fee, :expected_weight_handling_fee]
          response.each do |row|
            row = row.to_h
            seller_sku = user.seller_skus.find_by(sku: row["sku"])
            next if seller_sku.nil?

            seller_skus_records << {
              id: seller_sku.id,
              my_price: row["your-price"].to_f,
              total_fba_fee: row["estimated-fee-total"].to_f,
              expected_fullfillment_fee: row["expected-fulfillment-fee-per-unit"].to_f,
              expected_order_handling_fee: row["estimated-order-handling-fee-per-order"].to_f,
              expected_pick_pack_fee: row["estimated-pick-pack-fee-per-unit"].to_f,
              expected_referral_fee: row["estimated-referral-fee-per-unit"].to_f,
              expected_weight_handling_fee: row["estimated-weight-handling-fee-per-unit"].to_f
            }
            puts seller_sku.price.to_f, row["your-price"], row["expected-fulfillment-fee-per-unit"].to_f, row["estimated-order-handling-fee-per-order"].to_f, row["estimated-referral-fee-per-unit"].to_f, row["estimated-weight-handling-fee-per-unit"].to_f
          end
          seller_skus_records.each_slice(1000) do |sku_batch|
            SellerSku.import(columns, sku_batch, on_duplicate_key_update: [:my_price, :total_fba_fee, :expected_fullfillment_fee, :expected_order_handling_fee, :expected_pick_pack_fee, :expected_referral_fee, :expected_weight_handling_fee])
          end
        rescue => e
          puts e
        end
        report.update(report_read_status: "read")
      end
    end
  end

end
