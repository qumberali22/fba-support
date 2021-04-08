class GenerateAffiliateCsvsWorker
  include Sidekiq::Worker
  include Sidekiq::Status::Worker

  sidekiq_options retry: false, backtrace: true, queue: :critical

  def perform()
    User.joins(:qb_subscriptions).where(mws_key_valid: true).each do |user|
      user.generate_csv_for_affiliates
    end
  end
end
