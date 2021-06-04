class GenerateFinancialDataWorker

  def process()
    users = User.joins(:qb_subscriptions).where(mws_key_valid: true).distinct.each do |user|
      ProcessFinancialsEventWorker.new.perform(user.id)
      sleep(3)
    end
  end

end
