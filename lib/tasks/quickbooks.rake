namespace :quickbooks do
  desc "Daily stats about subscription"
  task stats_about_qb_charges: :environment do
    users = User.joins(:qb_subscriptions).distinct
    subscriptions = subscriptions_charged_today()
    shipment_invoices = shipment_invoice_charged_today()
    ppois = ppois_charged_by_today()
    UserMailer.qb_daily_charge_stats(subscriptions, shipment_invoices, ppois).deliver_now
  end

  def subscriptions_charged_today()
    QbSubscription.where("DATE_FORMAT(last_charged_at, '%Y-%m-%d %H:%i:%S') >= '#{Date.today.strftime("%Y-%m-%d")} 00:00:00' AND DATE_FORMAT(last_charged_at, '%Y-%m-%d %H:%i:%S') <= '#{Date.today.strftime("%Y-%m-%d")} 23:59:59'")
  end

  def shipment_invoice_charged_today()
    ShipmentInvoice.where("DATE_FORMAT(paid_date, '%Y-%m-%d %H:%i:%S') >= '#{Date.today.strftime("%Y-%m-%d")} 00:00:00' AND DATE_FORMAT(paid_date, '%Y-%m-%d %H:%i:%S') <= '#{Date.today.strftime("%Y-%m-%d")} 23:59:59'")
  end

  def ppois_charged_by_today()
    PendingPoIndex.where("DATE_FORMAT(charged_at, '%Y-%m-%d %H:%i:%S') >= '#{Date.today.strftime("%Y-%m-%d")} 00:00:00' AND DATE_FORMAT(charged_at, '%Y-%m-%d %H:%i:%S') <= '#{Date.today.strftime("%Y-%m-%d")} 23:59:59'")
  end

  task stats_about_qb_active_users: :environment do
    users = User.joins(:qb_subscriptions).where(valid_subscription: true)
    UserMailer.qb_active_users_stats(users).deliver_now
  end
end
