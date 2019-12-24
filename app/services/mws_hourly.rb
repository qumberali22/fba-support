class MwsHourly < MwsBaseService
  HOURLY_REPORTS = ["list_inventory_supply"]
  def process
    schedule_jobs(HOURLY_REPORTS)
  end

end
