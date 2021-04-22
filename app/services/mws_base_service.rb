class MwsBaseService

  REPORTS_WITH_PAST_ONE_YEAR_RANGE = [
    "_GET_FBA_FULFILLMENT_REMOVAL_ORDER_DETAIL_DATA_",
  ]

  def mws_historic(reports, user_id)
    ((puts "Empty Credentials MWS");return) if (user_id.mws_access_token.blank?) || (user_id.seller_id.blank?)
    add_to_queue(reports, user_id, true)
  end

  def schedule_jobs(reports)
    User.joins(:qb_subscriptions).where(mws_key_valid: true).each do |user|
      next if (user.mws_access_token.blank?) || (user.seller_id.blank?)
      add_to_queue(reports, user.id)
    end
  end

  def add_to_queue(reports, user_id, historic = false)
    reports.each do |report|
      start_time, end_time = mws_options(report, historic, user_id)
      MwsAmazonWorker.perform_async(report, user_id, start_time, end_time)
    end
  end

  def mws_options(report, historic, user_id)
    user = User.find(user_id)
    weekly_reports = ['_GET_FBA_ESTIMATED_FBA_FEES_TXT_DATA_']
    monthly_reports = ['_GET_FBA_FULFILLMENT_REMOVAL_ORDER_DETAIL_DATA_', '_GET_FBA_FULFILLMENT_REMOVAL_SHIPMENT_DETAIL_DATA_']
    hourly_reports = ["list_financial_events", "list_inventory_supply"]

    if historic || (user.report_logs.where(report_type: report).blank? && !(hourly_reports.include? report))
      start_ = 1.month.ago
      start_time = set_time(start_)
    else
      start_ = 1.day.ago
      start_ = 3.day.ago if ['_GET_FLAT_FILE_ALL_ORDERS_DATA_BY_ORDER_DATE_', '_GET_FLAT_FILE_ALL_ORDERS_DATA_BY_LAST_UPDATE_'].include? report
      start_ = 1.week.ago if weekly_reports.include? report
      start_ = 1.month.ago if monthly_reports.include? report
      start_ = 1.hour.ago if hourly_reports.include? report
      start_time = set_time(start_)
    end
    end_ = DateTime.now
    end_time = set_time(end_)
    [start_time, end_time]
  end

  def set_time(time)
    time = time.to_time.iso8601
  end

end
