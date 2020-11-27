class WorkOrderStatsService

  def initialize(user = nil, start_date = Date.today, end_date = Date.today)
    @users = user.present? ? User.where(id: user.id) : User.joins(:work_orders).where(outbound_shipments: {created_at: (start_date.beginning_of_day)..(end_date.end_of_day)})
    @start_date = start_date
    @end_date = end_date
  end

  def send_emails
    @users.distinct.each do |user|
      receiving_missing_products(@start_date, @end_date, user)
    end
  end

  def receiving_missing_products(start_date = Date.current, end_date = Date.current, user)
    wos = OutboundShipment.where('outbound_shipments.created_at > ? AND outbound_shipments.created_at < ?', start_date.beginning_of_day, end_date.end_of_day).joins(sql).joins(vendoritem: :vendor).where('vendors.user_id = ?', user.id)
    if wos.present?
      UserMailer.warehouse_wise_receiving_or_missing_products(user, wos).deliver_now
    end
  end

end
