class InventoryHealthWorker
  include Sidekiq::Worker
  include Sidekiq::Status::Worker

  sidekiq_options :retry => false, :backtrace => true, :queue => :default

  def perform()
    mws_developer_id = ENV["AWS_ACCESS_KEY_ID"]
    mws_developer_secret = ENV["AWS_SECRET_ACCESS_KEY"]

    User.joins(:qb_subscriptions).where(mws_key_valid: true).find_each do |user|
      begin
        reports = user.mws_report_requests.readable_listed.where(report_type: '_GET_FBA_FULFILLMENT_INVENTORY_HEALTH_DATA_')
        report = reports.last
        next if report.nil?

        client = MWS.reports(marketplace: user.mws_market_place_id,
          merchant_id: user.seller_id.to_s.upcase,
          aws_access_key_id: mws_developer_id,
          auth_token: user.mws_access_token,
          aws_secret_access_key: mws_developer_secret)

        response = client.get_report(report.report_id).parse
        columns = [:id, :age_0_90, :age_91_180, :age_181_270, :age_271_360, :age_365_plus]
        seller_skus_records = []
        response.each  do |line|
          seller_sku = user.seller_skus.find_by(sku: line["sku"])
          next if seller_sku.nil?

          seller_skus_records << {
            id: seller_sku.id,
            age_0_90: line["inv-age-0-to-90-days"],
            age_91_180: line["inv-age-91-to-180-days"],
            age_181_270: line["inv-age-181-to-270-days"],
            age_271_360: line["inv-age-271-to-365-days"],
            age_365_plus: line["inv-age-365-plus-days"]
          }
        end
        seller_skus_records.each_slice(500) do |sku_batch|
          SellerSku.import(columns, sku_batch, on_duplicate_key_update: [:age_0_90, :age_91_180, :age_181_270, :age_271_360, :age_365_plus])
        end
        reports.update_all(report_read_status: "read")
      rescue => e
        report.update(report_read_status: "read") if e.message.include?("InputDataError")
      end
    end
  end
end
