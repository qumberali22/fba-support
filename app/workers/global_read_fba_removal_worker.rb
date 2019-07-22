require 'peddler'
class GlobalReadFbaRemovalWorker
  include Sidekiq::Worker

  sidekiq_options :retry => false, :backtrace => true, :queue => :default
  def perform(user_id = nil)
    users = User.where(mws_key_valid: true)
    unless user_id.nil?
      users = users.where(:id => user_id)
    end
    users.each do |user|
      vendor_ids =  Vendor.where(user_id: user.id).pluck(:id)
      report = user.mws_report_requests.readable_listed.where(report_type: '_GET_FBA_FULFILLMENT_REMOVAL_SHIPMENT_DETAIL_DATA_').last
      if report.nil?
        next
      end

      begin
        puts "Repport ID: #{report.id}"
        client = MWS.reports(marketplace: user.mws_market_place_id,
          merchant_id: user.seller_id,
          aws_access_key_id: ENV["AWS_ACCESS_KEY_ID"],
          auth_token: user.mws_access_token,
          aws_secret_access_key: ENV["AWS_SECRET_ACCESS_KEY"])

        response = client.get_report(report.report_id).parse
        response.each  do |line|
          sku_str = line["sku"]
          if sku_str.blank?
            next
          end
          sku = user.seller_skus.where(:sku => sku_str).first_or_create
          sku.fnsku = line["fnsku"].to_s

          
          request_date = line["request-date"].to_datetime
          order_id = line["order-id"].to_s
          shipment_date = line["shipment-date"].to_datetime
          
          disposition = line["disposition"].to_s
          shipped_quantity = line["shipped-quantity"].to_i
          carrier = line["carrier"].to_s
          tracking_number = line["tracking-number"].to_s

          fba_removal_shipment = user.fba_removal_shipments.where(:seller_sku_id => sku.id).where(:tracking_number => tracking_number).where(:order_id => order_id).first_or_create

          fba_removal_shipment.shipment_date = shipment_date
          fba_removal_shipment.disposition = disposition
          fba_removal_shipment.request_date = request_date
          fba_removal_shipment.shipped_quantity = shipped_quantity
          fba_removal_shipment.carrier = carrier

          fba_removal_shipment.save
        end
        report.report_read_status = "read"
        report.save

      rescue Exception => error
        puts error
      end
    end
  end
end
