class SyncDimensionsForAllUsersService

  def sync_dimensions
    User.joins(:qb_subscriptions).where(mws_key_valid: true).each do |user|
      SyncDimensionsForUserWorker.perform_async(user.id)
    end
  end
end
