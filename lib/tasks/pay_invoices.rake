namespace :pay_invoices do

  desc "Charge approved shipment invoices"
    task shipment_invoices: :environment do
    users = User.joins(inbound_shipments: :shipment_invoice).where('shipment_invoices.paid_date IS NULL AND shipment_invoices.payment_requested_at IS NULL AND shipment_invoices.approval_date < ?', Date.current - 5.days).distinct
    invoices_hash = []
    users.each do |user|
      invoices = ShipmentInvoice.where('paid_date IS NULL AND payment_requested_at IS NULL AND approval_date < ?', Date.current - 5.days).joins(:inbound_shipment).where('inbound_shipments.user_id = ?', user.id)
      unless user.stripe_id.present?
        invoices_hash += no_credit_cart_notification(invoices, user)
        next
      end
      success_paid, failed_paid, requested_invoices = [], [], []
      invoices.each do |invoice|
        amount = invoice.total
        (invoice.update(paid_date: Time.current);next) if amount < 0.5

         begin
          charge = Stripe::Charge.create(customer: user.stripe_id,
                                         amount: (amount * 100).to_i,
                                         currency: "usd",
                                         description: "Shipment Invoice Payment #{invoice.id} #{invoice.name}",
                                         metadata: {
                                           type: "ShipmentInvoice",
                                           id: invoice.id,
                                           total: invoice.total,
                                           name: invoice.name
                                         })
          if charge.status == "succeeded"
            invoice.update(paid_date: Time.current, stripe_charge_id: charge.id,
                           default_source_bank: charge.source.object == "bank_account", source_last_four: charge.source.last4)
            success_paid << {amount: amount, shipment_id:  invoice.inbound_shipment.shipment_id, invoice_name: invoice.name}
            invoices_hash << { status: true, message: "Charged successfully.", amount: amount.round(2), shipment_id: invoice.inbound_shipment.shipment_id, invoice_name: invoice.name, user: user, prep_fee: invoice.prep_total}
          elsif charge.status == "pending"
            invoice.update(payment_requested_at: Time.current, stripe_charge_id: charge.id,
                           default_source_bank: charge.source.object == "bank_account", source_last_four: charge.source.last4)
            requested_invoices << {amount: amount, shipment_id:  invoice.inbound_shipment.shipment_id, invoice_name: invoice.name}
            invoices_hash << { status: true, message: "Invoice Charged requsted.", amount: amount.round(2), shipment_id: invoice.inbound_shipment.shipment_id, invoice_name: invoice.name, user: user, prep_fee: invoice.prep_total}
          else
            invoices_hash << { status: false, message: "Payment Failed.", amount: amount.round(2), shipment_id: invoice.inbound_shipment.shipment_id, invoice_name: invoice.name, user: user }
            failed_paid << {amount: amount, shipment_id:  invoice.inbound_shipment.shipment_id, invoice_name: invoice.name}
          end
        rescue => e
          invoice.update(declined: true)
          invoices_hash << { status: false, message: "Payment Failed. Reason: #{e.message}", amount: amount.round(2), shipment_id: invoice.inbound_shipment.shipment_id, invoice_name: invoice.name, user: user }
          failed_paid << {amount: amount, shipment_id:  invoice.inbound_shipment.shipment_id, invoice_name: invoice.name}
        end
      end
      UserMailer.send_invalid_card_notification(user).deliver_now unless failed_paid.blank?
    end
    send_stats_to_admin(invoices_hash)
  end

  desc "Charge closed(approved) Storage/Removal invoices."
  task storage_and_removal_invoices: :environment do
    ChargeInvoiceService.new.charge_storage_invoices
    ChargeInvoiceService.new.charge_removal_invoices
  end

  def no_credit_cart_notification(invoices, user)
    invoices_hash, shipment_ids = [], []
    invoices.each do |invoice|
      invoices_hash << { status: false, message: "No credit card.", amount: invoice.total.round(2), shipment_id: invoice.inbound_shipment.shipment_id, invoice_name: invoice.name, user: user }
      shipment_ids << invoice.inbound_shipment.shipment_id
    end
    UserMailer.shipment_invoice_failed(user, "Please add credit card so that we can charge you for invoice of shipment", shipment_ids).deliver_now
    invoices_hash
  end

  def send_stats_to_admin(invoices_hash)
    success_charge = invoices_hash.select{|h| h[:status] == true}
    failed_charge = invoices_hash.select{|h| h[:status] == false}
<<<<<<< HEAD
    units_processed, received_units_csv, shipped_units_csv, gated_items_csv, stats_by_managers = units_processed_stats(Date.current, Date.current)
    UserMailer.shipment_invoices_charge_stats(success_charge, failed_charge, ShipmentInvoice.where(approval_date: nil), units_processed, received_units_csv, shipped_units_csv, gated_items_csv, stats_by_managers).deliver_now
=======
    units_processed, received_units_csv, shipped_units_csv, gated_items_csv, warehouse_wise_work_orders_csv, stats_by_managers = units_processed_stats(Date.current, Date.current)
    UserMailer.shipment_invoices_charge_stats(success_charge, failed_charge, ShipmentInvoice.where(approval_date: nil), units_processed, received_units_csv, shipped_units_csv, gated_items_csv, warehouse_wise_work_orders_csv, stats_by_managers).deliver_now
>>>>>>> c1cd7a69e29965a7c19a71d2d1ae376e5f937a60
  end

  def units_processed_stats(start_date = Date.current, end_date = Date.current)
    work_orders = OutboundShipment.where('outbound_shipments.created_at > ? AND outbound_shipments.created_at < ?', start_date.beginning_of_day, end_date.end_of_day).joins(:vendoritem)
    received_quantity_in_units = work_orders.map(&:received_quantity_in_units).sum
    received_quantity_in_packs = work_orders.map(&:received_quantity).sum
    stats_by_managers = managers_wise_stats(work_orders)

    received_prep_fee = work_orders.sum{|w_o| w_o.vendoritem.seller_sku.prep_fee * w_o.received_quantity}.round(2)
    charged_prep_fee = ShipmentInvoice.where(paid_date: start_date.beginning_of_day..end_date.end_of_day).map(&:prep_total).sum.round(2)
    approved_prep_fee = ShipmentInvoice.where(approval_date: start_date.beginning_of_day..end_date.end_of_day).map(&:prep_total).sum.round(2)
    shipped_prep_fee = ShipmentInvoice.where(created_at: start_date.beginning_of_day..end_date.end_of_day).map(&:prep_total).sum.round(2)

    shipped_items = InboundShipmentItem.where('inbound_shipment_items.created_at > ? AND inbound_shipment_items.created_at < ?', start_date.beginning_of_day, end_date.end_of_day).joins(:outbound_shipments)
    shipped_quantity_in_units = shipped_items.map{|item| item.quantity_shipped * [item.outbound_shipments.last.bundle_quantity, 1].max }.sum
    shipped_quantity_in_packs = shipped_items.sum(:quantity_shipped)

    received_units_csv = received_work_order_csv(start_date, end_date)
    shipped_units_csv = shipped_items_csv(start_date, end_date)
    gated_units_csv = gated_items_csv(start_date, end_date)
<<<<<<< HEAD
=======
    warehouse_wise_work_orders_csv =warehouse_work_orders_csv(start_date, end_date)
>>>>>>> c1cd7a69e29965a7c19a71d2d1ae376e5f937a60

    [{
      received_quantity_in_units: received_quantity_in_units,
      received_quantity_in_packs: received_quantity_in_packs,
      shipped_quantity_in_units: shipped_quantity_in_units,
      shipped_quantity_in_packs: shipped_quantity_in_packs,
      charged_prep_fee: charged_prep_fee,
      approved_prep_fee: approved_prep_fee,
      shipped_prep_fee: shipped_prep_fee,
      received_prep_fee: received_prep_fee,
<<<<<<< HEAD
    }, received_units_csv, shipped_units_csv, gated_items_csv, stats_by_managers]
=======
    }, received_units_csv, shipped_units_csv, gated_units_csv, warehouse_wise_work_orders_csv, stats_by_managers]
>>>>>>> c1cd7a69e29965a7c19a71d2d1ae376e5f937a60
  end

  def received_work_order_csv(start_date = Date.current, end_date = Date.current)
    users_ids = OutboundShipment.where('outbound_shipments.created_at > ? AND outbound_shipments.created_at < ?', start_date.beginning_of_day, end_date.end_of_day).joins(vendoritem: :vendor).group('vendors.user_id').distinct.pluck('vendors.user_id')
    file_name = "units-processed-at-#{start_date.strftime("%B %d, %Y")}"
    received_units_csv = CSV.generate do |csv|
      csv << ["Vendor Owner", "Quantity Received", "Pack Count/Bundle Quantity", "Cost", "Vendor", "Seller Sku", "PO CODE", "Warehouse"]
      users_ids.each do |uid|
        wos = OutboundShipment.where('outbound_shipments.created_at > ? AND outbound_shipments.created_at < ?', start_date.beginning_of_day, end_date.end_of_day).joins(vendoritem: :vendor).where('vendors.user_id=?', uid)
        next if wos.blank?

        csv << [User.find(uid).full_name, "", "", "", "", ""]
        wos.each do |wo|
          csv << ["", wo.received_quantity, wo.bundle_quantity, wo.cost, wo.vendor_name, wo.sellersku, wo.purchase_order_name, wo.warehouse_address]
        end
      end
    end
    received_units_csv
  end

  def shipped_items_csv(start_date = Date.current, end_date = Date.current)
    shipped_items = InboundShipmentItem.where('inbound_shipment_items.created_at > ? AND inbound_shipment_items.created_at < ?', start_date.beginning_of_day, end_date.end_of_day).joins(:outbound_shipments)
    file_name = "units-shipped-at-#{start_date.strftime("%B %d, %Y")}"
    shipped_units_csv = CSV.generate do |csv|
      csv << ["Quantity Shipped", "Pack Count/Bundle Quantity", "Cost", "Title", "Seller Sku", "Warehouse"]
      shipped_items.each do |item|
        title = item.vendoritem&.vendorasin&.name || item.item_sku&.item_name
        csv << [item.quantity_shipped, [item.bundle_quantity, 1].max, item.item_cost.round(2), title, item.seller_sku, item.warehouse_address]
      end
    end
    shipped_units_csv
  end

  def gated_items_csv(start_date = Date.current, end_date = Date.current)
    users_ids = OutboundShipment.where('outbound_shipments.created_at > ? AND outbound_shipments.created_at < ?', start_date.beginning_of_day, end_date.end_of_day).joins(vendoritem: [:vendor, :seller_sku]).where.not(seller_skus: {sku_status: "OK"}).group('vendors.user_id').distinct.pluck('vendors.user_id')
    file_name = "gated-items-for-#{Date.today.strftime("%B %d, %Y")}"
    gated_items_csv = CSV.generate do |csv|
      csv << ["Vendor Owner", "PO Name", "Vendor", "ASIN", "SKU", "Gating Reason", "Stranded Reason", "Receiving Quantity", "Warehouse"]
      users_ids.each do |uid|
        wos = OutboundShipment.where('outbound_shipments.created_at > ? AND outbound_shipments.created_at < ?', start_date.beginning_of_day, end_date.end_of_day).joins(vendoritem: [:vendor, :seller_sku]).where.not(seller_skus: {sku_status: "OK"}).where('vendors.user_id=?', uid)
        next if wos.blank?

        csv << [User.find(uid).full_name, "", "", "", "", ""]
        wos.each do |wo|
          csv << ["", wo.purchase_order_name,
                      wo.vendor_name,
                      wo.asin,
                      wo.sku,
                      wo.sku_status,
                      wo.sku_stranded_reason,
                      wo.received_quantity,
                      wo.warehouse_address]
        end
      end
    end
    gated_items_csv
  end

  def warehouse_work_orders_csv(start_date = Date.current, end_date = Date.current)
    sql = 'INNER JOIN pending_pos ON pending_pos.id = outbound_shipments.workable_id INNER JOIN pending_po_indices ON pending_po_indices.id = pending_pos.pending_po_index_id'
    warehouse_ids = OutboundShipment.where('outbound_shipments.created_at > ? AND outbound_shipments.created_at < ?', start_date.beginning_of_day, end_date.end_of_day).joins(sql).group('pending_po_indices.company_address_id').distinct.pluck('pending_po_indices.company_address_id').reject(&:blank?)
    warehouse_wise_work_orders_csv = CSV.generate do |csv|
      csv << ["Vendor Owner", "Quantity Received", "Pack Count/Bundle Quantity", "Cost", "Vendor", "Seller Sku", "PO CODE"]
      warehouse_ids.each do |warehouse_id|
        address = Address.find_by(id: warehouse_id).warehouse_address
        wos = OutboundShipment.where('outbound_shipments.created_at > ? AND outbound_shipments.created_at < ?', start_date.beginning_of_day, end_date.end_of_day).joins(sql).where('pending_po_indices.company_address_id = ?', warehouse_id)
        next if wos.blank?

        csv << ["#{address[:name]} - #{address[:address_line2]}, #{address[:address_line1]}, #{address[:state_or_province_code]} #{address[:postal_code]}, #{address[:country_code]}"]
        wos.each do |wo|
          csv << [wo.vendor_owner_name, wo.received_quantity,
                  wo.bundle_quantity, wo.cost, wo.vendor_name,
                  wo.sellersku, wo.purchase_order_name]
        end
      end
    end
    warehouse_wise_work_orders_csv
  end

  def managers_wise_stats(work_orders)
    return [] if work_orders.blank?

    receivers = User.where(id: work_orders.pluck(:receiver_id))
    warehouse_managers = User.warehouse_managers
    stats_by_managers = []

    warehouse_managers.each do |manager|
      next if work_orders.where(receiver_id: [manager.id, manager.workers.pluck(:id)].flatten).blank?
      stats_by_receivers = []
        receivers.where("warehouse_manager_id = :manager_id OR id = :manager_id.", manager_id: manager.id).each do |user|
        receiver_work_orders = work_orders.where(receiver_id: user.id)
        received_in_units = receiver_work_orders.map(&:received_quantity_in_units).sum
        received_in_packs = receiver_work_orders.map(&:received_quantity).sum
        prep_fee = receiver_work_orders.sum{|w_o| w_o.vendoritem.seller_sku.prep_fee * w_o.received_quantity}.round(2)
        stats_by_receivers << {full_name: user.full_name, email: user.email, received_in_units: received_in_units, received_in_packs: received_in_packs, prep_fee: prep_fee}
      end
      manager_received_in_units = stats_by_receivers.sum{|receiver_stats| receiver_stats[:received_in_units] }
      manager_received_in_packs = stats_by_receivers.sum{|receiver_stats| receiver_stats[:received_in_packs] }
      manager_prep_fee = stats_by_receivers.sum{|receiver_stats| receiver_stats[:prep_fee] }.round(2)
      stats_by_managers << {manager_stats: {full_name: manager.full_name, email: manager.email, received_in_units: manager_received_in_units, received_in_packs: manager_received_in_packs, prep_fee: manager_prep_fee }, stats_by_receivers: stats_by_receivers}
    end

    other_managers = receivers.where(warehouse_manager_id: nil).where.not(id: warehouse_managers.pluck(:id))
    other_managers.each do |o_manager|
      own_work_orders = work_orders.where(receiver_id: o_manager.id)
      received_in_units = own_work_orders.map(&:received_quantity_in_units).sum
      received_in_packs = own_work_orders.map(&:received_quantity).sum
      prep_fee = own_work_orders.sum{|w_o| w_o.vendoritem.seller_sku.prep_fee * w_o.received_quantity}.round(2)
      stats_by_managers << {manager_stats: {full_name: o_manager.full_name, email: o_manager.email, received_in_units: received_in_units, received_in_packs: received_in_packs, prep_fee: prep_fee}, stats_by_receivers: []}
    end
    stats_by_managers
  end

end
