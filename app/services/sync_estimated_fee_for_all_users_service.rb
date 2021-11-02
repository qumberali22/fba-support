class SyncEstimatedFeeForAllUsersService

  def sync_fees
    User.joins(:qb_subscriptions).where(mws_key_valid: true).each do |user|
      SyncEstimatedFeeForUserWorker.perform_async(user.id)
    end
  end
end
