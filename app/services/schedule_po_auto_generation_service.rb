class SchedulePoAutoGenerationService
  def initialize()
    @vendors = Vendor.joins(vendoritem: :seller_sku)
  end

  def schedule_jobs()
    @vendors.each do |vendor|
      AutoGeneratePosWorker.perform_async(vendor.id)
    end
  end

end
