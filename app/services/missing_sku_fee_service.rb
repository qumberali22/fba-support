class MissingSkuFeeService

  def initialize
    @users = User.joins(:qb_subscriptions).where(mws_key_valid: true)
  end

  def schedule_workers
    @users.each do |user|
      SaveMissingSkuFeeWorker.perform_async(user.id)
    end
  end
end
