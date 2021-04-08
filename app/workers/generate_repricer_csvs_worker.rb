class GenerateRepricerCsvsWorker
  include Sidekiq::Worker
  include Sidekiq::Status::Worker

  sidekiq_options retry: false, backtrace: true, queue: :critical

  def perform()
    users = User.joins(:qb_subscriptions).where(mws_key_valid: true)
    directory_path = "public/repricers_csvs"
    FileUtils.mkdir_p directory_path

    users.each do |user|
      file_path = Rails.root.join(directory_path,"#{user.id}.csv")
      CSV.open(file_path, "w") do |csv|
        csv << ["SKU", "COST_PRICE", "BUNDLE_QUANTIY"]
        user.seller_skus.where('cost IS NOT NULL AND cost > ?', 0).each do |ssku|
          csv << [ssku.sku, ssku.cost, ssku.pack_count]
        end
      end
      s3_object = S3_BUCKET.put_object({ key: "repricing_daily_csv_#{user.id}.csv", body: open(file_path, 'rb'), acl: 'public-read'})
    end
    `rm -fr #{directory_path}`
  end

end
