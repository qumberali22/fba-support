class SchedulePoAutoGenerationService
  def initialize()
    @vendors = Vendor.joins(vendoritems: :seller_sku).uniq
  end

  def schedule_jobs()
    @vendors.each do |vendor|
      AutoGeneratePosWorker.perform_async(vendor.id)
    end
  end

end
