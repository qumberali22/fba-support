class WorkOrderStatsService
  require 'axlsx'

  def initialize(user = nil, start_date = Date.today, end_date = Date.today)
    @users = user.present? ? User.where(id: user.id) : User.joins(:work_orders).where(outbound_shipments: {created_at: (start_date.beginning_of_day)..(end_date.end_of_day)})
    @start_date = start_date
    @end_date = end_date
  end

  def send_emails
    @users.distinct.each do |user|
      receiving_missing_products(@start_date, @end_date, user)
    end
  end

  def receiving_missing_products(start_date = Date.current, end_date = Date.current, user)
    wos = OutboundShipment.where('outbound_shipments.created_at > ? AND outbound_shipments.created_at < ?', start_date.beginning_of_day, end_date.end_of_day).joins(vendoritem: :vendor).where('vendors.user_id = ?', user.id).where(workable_type: 'PendingPo')
    if wos.present?
      xlsx_package = Axlsx::Package.new
      xlsx_package.use_autowidth = true
      work_book = xlsx_package.workbook
      header_style = work_book.styles.add_style({alignment: {horizontal: :center, vertical: :top, wrap_text: true}})

      work_book.add_worksheet(name: "Received  Details") do |sheet|
        headers = ["PO #", "Vendor", "Received Quantity In Unit", "Received Quantity In Bundles", "Item"]
        work_book.styles.fonts.first.name = 'Calibri'
        header_row = sheet.add_row headers, height: 34, b: true, sz: 12, a: true

        header_row.cells.each_with_index do |header_cell, header_cell_index|
          header_cell.style = header_style
        end
        sheet.sheet_view.pane do |pane|
          pane.top_left_cell = "A2"
          pane.state = :frozen_split
          pane.y_split = 1
          pane.x_split = 0
          pane.active_pane = :bottom_right
        end

        wos.each do |work_order|
          row = sheet.add_row ({
              "PO #" => work_order.po_code,
              "Vendor" => work_order.vendor_name,
              "Received Quantity In Unit" => work_order.received_quantity_in_units,
              "Received Quantity In Bundle" => work_order.received_quantity ,
              "Item" => work_order&.vendoritem&.title
            }.values), types: [nil, :string]
        end
      end

      work_book.add_worksheet(name: "Missing  Details") do |sheet|
        headers = ["PO #", "Vendor", "Missing Quantity in Unit", "Missing Quantity in Bundle", "Item"]
        work_book.styles.fonts.first.name = 'Calibri'
        header_row = sheet.add_row headers, height: 34, b: true, sz: 12, a: true

        header_row.cells.each_with_index do |header_cell, header_cell_index|
          header_cell.style = header_style
        end
        sheet.sheet_view.pane do |pane|
          pane.top_left_cell = "A2"
          pane.state = :frozen_split
          pane.y_split = 1
          pane.x_split = 0
          pane.active_pane = :bottom_right
        end

        wos.select{ |wo| wo.workable.missing > 0 }.each do |work_order|
          row = sheet.add_row ({
            "PO #" => work_order.po_code,
            "Vendor" => work_order.vendor_name,
            "Missing Quantity in Unit" => work_order.workable.missing,
            "Missing Quantity in Bundle" => work_order.workable.missing / work_order.workable.bundle_quantity,
            "Item" => work_order&.vendoritem&.title
          }.values), types: [nil, :string]
        end
      end

      UserMailer.warehouse_wise_receiving_or_missing_products(user, wos, xlsx_package.to_stream.read.force_encoding('utf-8')).deliver_now
    end
  end

end
