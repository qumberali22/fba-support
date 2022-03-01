namespace :dashboard do
  desc 'generate new dashboard'
  task update: :environment do
    begin
    #User.all.each do |user|
      user = User.find(5)
      inbound_shipments = user.warehouse_worker? ? user.warehouse_manager.inbound_shipments : (user.admin? ? InboundShipment.all : user.inbound_shipments)
      in_progress_units = 0
      in_progress_shipments = 0
      inbound_shipments.each do |shipment|
        next if ["CLOSED", "DELETED", "SHIPPED", "DELIVERED", "CANCELLED", nil].include? shipment.shipment_status
        shipment.outbound_shipments.each do |work_order|
          in_progress_units += (work_order.loose_box ? work_order.working_quantity : work_order.box_qty * work_order.case_qty) * work_order.ppo_bundle_quantity
        end
        in_progress_shipments += 1
      end
      dashboard = Dashboard.where(dashboard_date: Date.current, user_id: current_user.id).first_or_create!
      dashboard.update(in_progress_unit: in_progress_units, in_progress_shipment: in_progress_shipments)
    #end
    rescue => ex
      puts "rake dashboard:create is not completed due to exception: #{ex}."
    end
  end
end
