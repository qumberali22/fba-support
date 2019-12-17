class GenerateAffiliateCsvsWorker
  include Sidekiq::Worker
  include Sidekiq::Status::Worker

  sidekiq_options retry: false, backtrace: true, queue: :critical

  def perform()
    User.where(mws_key_valid: true).each do |user|
      begin
        user.generate_csv_for_affiliates
      rescue
        next
      end
    end
  end
end
