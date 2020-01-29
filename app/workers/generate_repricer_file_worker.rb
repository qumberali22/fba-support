class GenerateRepricerFileWorker
  include Sidekiq::Worker
  include Sidekiq::Status::Worker

  sidekiq_options retry: false, backtrace: true, queue: :critical

  def perform
    User.includes(:seller_skus).uniq.each do |user|
      puts "Generating File for #{user.email} with id #{user.id}"
      user.generate_csv_for_repricing
      user.generate_csv_for_bqool
    end
  end
end
