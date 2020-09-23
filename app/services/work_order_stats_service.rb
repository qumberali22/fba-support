class WorkOrderStatsService

  def initialize(user = nil, start_date = Date.today, end_date = Date.today)
    @users = user.present? ? User.where(id: user.id) : User.joins(:work_orders).where(work_orders: {created_at: (start_date.beginning_of_day)..(end_date.end_of_day)})
  end

  def send_emails
    @users.distinct.each do |user|
      UserMailer.daily_stats_for_user(user)
    end
  end
end
