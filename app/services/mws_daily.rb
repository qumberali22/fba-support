class MwsDaily < MwsBaseService
  DAILY_REPORTS = ["_GET_FBA_FULFILLMENT_REMOVAL_ORDER_DETAIL_DATA_"]
  def process
    schedule_jobs(DAILY_REPORTS)
  end

end
