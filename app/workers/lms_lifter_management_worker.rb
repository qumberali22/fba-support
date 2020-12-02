class LmsLifterManagementWorker
  include Sidekiq::Worker
  include Sidekiq::Status::Worker

  sidekiq_options retry: true, backtrace: true, queue: :default
  def perform(user_id)
    user = User.find_by(id: user_id)
    LmsLifterService.new(user).generate_membership
  end
end
