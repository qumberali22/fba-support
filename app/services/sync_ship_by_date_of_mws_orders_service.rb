class SyncShipByDateOfMwsOrdersService

  def sync_ship_by_date
    User.joins(:qb_subscriptions).where(mws_key_valid: true).each do |user|
      SyncShipByDateMwsOrdersWorker.perform_async(user.id)
    end
  end
end
