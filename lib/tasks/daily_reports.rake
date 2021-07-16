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

  desc "Update quantity to be expire in month"
  task update_quantity_to_be_expire_in_month: :environment do
    User.joins(:qb_subscriptions).where(mws_key_valid: true).each do |user|
      user.seller_skus.joins(:work_orders).where.not(outbound_shipments: {expired_date: nil}).distinct.each do |seller_sku|
        work_orders = seller_sku.work_orders.where(workable_type: "PendingPo").order("created_at asc")
        first_received_date = work_orders.pluck(:created_at).first
        mws_order_items = seller_sku.user.mws_orders.joins(mws_order_items: :seller_sku).where(FiltersService.purchase_date_query_string(first_received_date, Time.now)).valid.where(sales_channel: "Amazon.com").where(mws_order_items: {seller_sku_id: seller_sku.id})
        units_sold = mws_order_items.sum("mws_order_items.quantity")
        quantity_to_be_expired_in_month = 0
        work_orders.where("in_shipment_quantity > 0").each do |work_order|
          if work_order.in_shipment_quantity.to_i <= units_sold
            units_sold -= work_order.in_shipment_quantity
          else
            if work_order.expired_date
              days_left = (work_order.expired_date - Date.today).to_i
              quantity_to_be_expired_in_month += (work_order.in_shipment_quantity.to_i - units_sold) if days_left > 0 && days_left <= 90
            end
            units_sold = 0
          end
        end
        seller_sku.update(quanity_to_be_expired_in_month: quantity_to_be_expired_in_month)
      end
    end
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
