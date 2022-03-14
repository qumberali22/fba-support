require 'peddler'
class GlobalReadFbaRemovalWorker
  include Sidekiq::Worker

  sidekiq_options :retry => false, :backtrace => true, :queue => :default
  def perform(user_id = nil)
    users = User.joins(:qb_subscriptions).where(mws_key_valid: true)
    users = users.where(:id => user_id) unless user_id.nil?
    users.each do |user|
      vendor_ids =  Vendor.where(user_id: user.id).pluck(:id)
      shipments_data = []
      columns = [:seller_sku_id, :order_id, :tracking_number, :shipment_date,
                 :disposition, :request_date, :shipped_quantity, :carrier, :user_id]
      report = user.mws_report_requests.readable_listed.where(report_type: '_GET_FBA_FULFILLMENT_REMOVAL_SHIPMENT_DETAIL_DATA_').last
      if report.nil?
        next
      end

      begin
        puts "Repport ID: #{report.id}"
        client = MWS.reports(marketplace: user.mws_market_place_id,
          merchant_id: user.seller_id.to_s.upcase,
          aws_access_key_id: ENV["AWS_ACCESS_KEY_ID"],
          auth_token: user.mws_access_token,
          aws_secret_access_key: ENV["AWS_SECRET_ACCESS_KEY"])

        response = client.get_report(report.report_id).parse
        response.each  do |line|
          sku_str = line["sku"]
          next if sku_str.blank?
          sku = user.seller_skus.where(sku: sku_str, marketplace_id: 'ATVPDKIKX0DER').first_or_create
          sku.fnsku = line["fnsku"].to_s


          request_date = line["request-date"].to_datetime
          order_id = line["order-id"].to_s
          shipment_date = line["shipment-date"].to_datetime

          disposition = line["disposition"].to_s
          shipped_quantity = line["shipped-quantity"].to_i
          carrier = line["carrier"].to_s
          tracking_number = line["tracking-number"].to_s
          shipments_data << {
            seller_sku_id: sku.id,
            order_id: order_id,
            tracking_number: tracking_number,
            shipment_date: shipment_date,
            disposition: disposition,
            request_date: request_date,
            shipped_quantity: shipped_quantity,
            carrier: carrier,
            user_id: user.id
          }
        end
        FbaRemovalShipment.import(columns, shipments_data, validate: true, on_duplicate_key_update: [:shipment_date, :disposition, :request_date, :shipped_quantity, :carrier, :user_id])
        report.update(report_read_status: "read")
        FbaRemovalShipment.where(assign_to_same_shipments: true).map(&:assign_same_shipments)
      rescue Exception => error
        puts error
      end
    end
  end
end
