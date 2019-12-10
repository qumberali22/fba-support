class GenerateRepricerFileWorker
  include Sidekiq::Worker
  include Sidekiq::Status::Worker

  sidekiq_options :retry => false, :backtrace => true, :queue => :critical

  def perform()
    User.joins(:seller_skus).uniq.each do |user|
      user.generate_csv_for_repricing
    end
  end
end
