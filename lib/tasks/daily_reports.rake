namespace :reports do
  desc "Runs Daily reports"
  task run_daily: :environment do
    GlobalRequestReportWorker.perform_async('DAILY')
  end

  desc "Affiliate Daily Email To Manager"
  task affiliates_stats_to_manager: :environment do
    User.affiliate_managers.includes(:affiliates).each do |manager|
      affiliates_data = []
      manager.affiliates.each do |affiliate|
        sales_data = affiliate.sales_data(Date.yesterday, Date.yesterday)
        affiliates_data << {full_name: affiliate.full_name, email: affiliate.email, sales_data: sales_data} if sales_data[:sales_unit] > 0
      end
      UserMailer.affiliates_stats_for_manager(manager, affiliates_data).deliver_now
    end
  end

  desc "Affiliate Daily Performance Report To Manager"
  task affiliates_performance_report_to_manager: :environment do
    AffiliatesPerformanceService.new.generate_reports
  end

  desc "Check For Pending Products"
  task check_pending_products: :environment do
    work_orders = OutboundShipment.joins({vendoritem: :seller_sku}, :location_item)
    work_orders.where.not(seller_skus: {sku_status: "OK"}).where(shipment_id: nil).each do |work_order|
      GenerateTestShipmentPlanService.new(work_order.vendoritem.seller_sku.user, work_order.vendoritem.seller_sku, 1).generate_shipment_plan
      sleep(1)
    end

    work_orders = work_orders.where(seller_skus: {sku_status: "OK"}).where(shipment_id: nil)
    manager_ids = User.where(id: work_orders.pluck(:receiver_id), warehouse_manager_id: nil).ids
    workers = User.where(id: work_orders.pluck(:receiver_id)).where.not(warehouse_manager_id: nil)
    worker_manager_ids = workers.warehouse_managers.ids
    warehouse_managers = User.find(manager_ids + worker_manager_ids)
    warehouse_managers.each do |warehouse_manager|
      workers = warehouse_manager.workers
      work_orders_by_manager = work_orders.where(receiver_id: (workers.ids+[warehouse_manager.id]))
      UserMailer.notify_pending_items(work_orders, warehouse_manager).deliver_now
    end
  end
end
