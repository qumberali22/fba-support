desc "Send Email of Work Orders to Each Warehouse"
task work_order_mail_to_warehouse: :environment do
  User.joins(company: :addresses).where(addresses: {owner_address: true}).where(role_id: [1,3]).reject{|user| user.email == "steven@dailydistro.com"}.each do |user|
    work_order_records = []
    work_orders = OutboundShipment.where(workable_type: "LocationItem", receiver_id: user.id, shipment_id: nil)
    next if work_orders.blank?

    work_orders.each do |work_order|
      work_order_records << {
        location: work_order.location ,
        user: work_order&.vendoritem&.vendor&.user&.full_name || "N/A",
        company: work_order&.vendoritem&.vendor&.user&.company&.name || "N/A",
        po_code: work_order.po_name,
        title: work_order&.vendoritem&.seller_sku&.item_name || work_order&.vendoritem&.vendortitle || work_order&.vendoritem&.vendorasin&.brand&.name || "N/A",
        asin: work_order&.asin,
        upc: work_order&.vendoritem&.vendorasin&.upc,
        vendorsku: work_order&.vendoritem&.vendorsku,
        fnsku: work_order&.vendoritem&.seller_sku&.fnsku,
        quantity: work_order.working_quantity
      }
    end

    if work_order_records.any?
      work_orders_csv = CSV.generate do |csv|
        csv << ["Location", "User", "Company", "PO #", "Title", "Asin", "UPC", "Vendorsku", "Fnsku", "Quantity"]
        work_order_records.each do |work_order_record|
          csv << [work_order_record[:location], work_order_record[:user],
            work_order_record[:company], work_order_record[:po_code],
            work_order_record[:title], work_order_record[:asin],
            work_order_record[:upc], work_order_record[:vendorsku],
            work_order_record[:fnsku], work_order_record[:quantity]]
        end
      end
      UserMailer.pending_items_in_work_orders(user, work_orders_csv).deliver_now
    end

  end
end
