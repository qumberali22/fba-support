class UpdateDailyInventoryWorker
  include Sidekiq::Worker
  include Sidekiq::Status::Worker

  sidekiq_options :retry => true, :backtrace => true, :queue => :default


  def perform
    User.where(mws_key_valid: true).find_each do |user|
      mws_developer_id = ENV['AWS_ACCESS_KEY_ID']
      mws_developer_secret = ENV['AWS_SECRET_ACCESS_KEY']
      user.mws_report_requests.readable_listed.where(report_type: '_GET_FBA_MYI_UNSUPPRESSED_INVENTORY_DATA_').each do |report|
        p user.as_json, report.as_json
        begin
          client = MWS.reports(marketplace: user.mws_market_place_id,
            merchant_id: user.seller_id,
            aws_access_key_id: mws_developer_id,
            auth_token: user.mws_access_token,
            aws_secret_access_key: mws_developer_secret)
          response = client.get_report(report.report_id).parse
          response.each  do |row|
            seller_sku = user.seller_skus.where(sku: row["sku"]).first
            #ignore adding inactive sku
            next if seller_sku.nil?
            inventory_history = seller_sku.inventory_histories.create(
                                            price: row["your-price"],
                                            fulfillable_quantity: row["afn-fulfillable-quantity"],
                                            unsellable_quantity: row["afn-unsellable-quantity"],
                                            reserved_quantity: row["afn-reserved-quantity"],
                                            total_quantity: row["afn-total-quantity"],
                                            per_unit_volume: row["per-unit-volume"],
                                            inbound_working_quantity: row["afn-inbound-working-quantity"],
                                            inbound_shipped_quantity: row["afn-inbound-shipped-quantity"],
                                            inbound_receiving_quantity: row["afn-inbound-receiving-quantity"]
                                            )
            seller_sku.update(sales_velocity: (seller_sku.formatted_sales_velocity), unsellable_quantity: row["afn-unsellable-quantity"])
          end
          report.report_read_status = "read"
          report.save
        rescue Exception => error
          puts error
        end
      end
    end
  end
end
