class SyncShipByDateMwsOrdersWorker
  include Sidekiq::Worker
  include Sidekiq::Status::Worker

  sidekiq_options retry: true, backtrace: true, queue: :default

  def perform(user_id)
    @user = User.find_by(id: user_id)
    return if user.nil?
    start_date = "2021/12/07".to_date
    mws_orders = @user.mws_orders.where(shipped_date: nil).where( "DATE_FORMAT(CONVERT_TZ(mws_orders.purchase_date,'UTC','America/Los_Angeles'), '%Y-%m-%d %H:%i:%S') >= ?", "#{start_date.strftime("%Y-%m-%d")} 00:00:00")
    columns = [:id, :shipped_date]
    records = []
    mws_orders.each_slice(50) do |mws_orders_batch, index|
      amazon_order_ids = mws_orders_batch.map(&:amazon_order_id)
      retries = 0
      begin
        response = client.get_order(amazon_order_ids).parse
        records << parse_data_from_orders(response)
      rescue => e
        puts e.message
        if (e.message.include?('throttled') || e.message.include?('throttling')) and retries <= 3
          puts e.message
          sleep(10)
          retry
        end
        retries += 1
      end
    end
    MwsOrder.import(columns, records.flatten, on_duplicate_key_update: [:shipped_date])
  end

  def client
    MWS.orders(
      merchant_id: @user.seller_id,
      aws_secret_access_key: ENV['AWS_SECRET_ACCESS_KEY'],
      marketplace: ENV['MARKETPLACE_ID'],
      aws_access_key_id: ENV['AWS_ACCESS_KEY_ID'],
      auth_token: @user.mws_access_token)
  end

  def parse_data_from_orders(data)
    orders = data.dig("Orders", "Order")

    orders.map do |order|
      mws_order = @user.mws_orders.find_by(amazon_order_id: order['AmazonOrderId'].to_s)
      {
        id: mws_order.id,
        shipped_date: Time.parse(order['LatestShipDate'])
      }
    end
  end
end
