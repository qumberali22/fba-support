class SaveMissingSkuFeeWorker
  include Sidekiq::Worker
  include Sidekiq::Status::Worker

  sidekiq_options retry: false, backtrace: true, queue: :critical

  def perform(user_id)
    user = User.find_by(id: user_id)
    seller_skus = user.seller_skus.valid.where(expected_fullfillment_fee: [0, nil])
    sku_data = []
    columns = [:id, :expected_fullfillment_fee, :total_fba_fee]
    seller_skus.each do |sku|
      item_fee = sku.vendorasin.fba_fee_by_item
      sku_data << {
        id: sku.id, expected_fullfillment_fee: item_fee, total_fba_fee: item_fee
      }
    end
    SellerSku.import(columns, sku_data, on_duplicate_key_update: [:expected_fullfillment_fee, :total_fba_fee])
  end
end
