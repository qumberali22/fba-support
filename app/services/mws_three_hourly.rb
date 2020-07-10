class MwsThreeHourly < MwsBaseService
  THREE_HOURLY_REPORTS = ["_GET_FLAT_FILE_ALL_ORDERS_DATA_BY_LAST_UPDATE_"]
  def process
    schedule_jobs(THREE_HOURLY_REPORTS)
  end

end
