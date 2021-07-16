namespace :re_order do
  desc "Pulls daily inventory and syncs it with SKUs"
  task build_inventory: :environment do
    User.joins(:qb_subscriptions).where(mws_key_valid: true).find_each do |user|
      PullInventoryQuantityWorker.perform_async(user.id)
    end
  end
end
