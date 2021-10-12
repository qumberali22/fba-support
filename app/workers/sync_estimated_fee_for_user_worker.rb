class SyncEstimatedFeeForUserWorker
  include Sidekiq::Worker
  include Sidekiq::Status::Worker

  sidekiq_options retry: false, backtrace: true, queue: :mws

  def perform(user_id = nil)
    user = User.find_by(id: user_id)
    seller_skus = user.seller_skus.valid.joins(:vendorasin).where("commissionpct = 0 OR commissionpct IS NULL OR last_refresh_date_for_fees IS NULL OR Date(last_refresh_date_for_fees) <= ?", Date.current - 7.days).distinct

    seller_skus.each_slice(10).each_with_index do |batch, index|
      puts "Index------------------#{index}"
      asins_hash = []
      batch.map{|seller_sku| asins_hash << { price: seller_sku.price, asin: seller_sku.vendorasin.asin} }
      RefreshFessService.new(user, asins_hash).sync_fees
    end

  end

end
