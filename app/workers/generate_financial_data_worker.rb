class GenerateFinancialDataWorker

  def process()
    users = User.joins(:qb_subscriptions).where(mws_key_valid: true).distinct.each do |user|
      ProcessFinancialsEventWorker.perform_async(user.id)
      sleep(3)
    end
  end

end
