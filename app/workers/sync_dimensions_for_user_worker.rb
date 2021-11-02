class SyncDimensionsForUserWorker
  include Sidekiq::Worker
  include Sidekiq::Status::Worker

  sidekiq_options retry: false, backtrace: true, queue: :mws

  def perform(user_id = nil)
    user = User.find_by(id: user_id)
    seller_skus = user.seller_skus.valid.joins(:vendorasin).where("(packagewidth = 0 OR packagewidth IS NULL) AND (packageheight = 0 OR packageheight IS NULL) AND (packagelength = 0 OR packagelength IS NULL) AND (packageweight = 0 OR packageweight IS NULL) OR ((storage_fee_from_jan_to_sep = 0 OR storage_fee_from_jan_to_sep IS NULL) AND (storage_fee_from_oct_to_dec = 0 OR storage_fee_from_oct_to_dec IS NULL)) OR last_refresh_date_for_dimensions IS NULL OR DATE(last_refresh_date_for_dimensions) < ?", Date.current - 7.days).order("DATE(last_refresh_date_for_dimensions)").limit(2000).distinct

    seller_skus.each_slice(5).each_with_index do |batch, index|
      asins = batch.map{|seller_sku| seller_sku.vendorasin.asin}
      SyncDimensionsService.new(user, asins).dimensions_data
    end
  end

end
