class GenerateReconGrandTotalService
  require 'axlsx'

  def self.generate_pending_po_indices_xlsx(pending_po_indexes = [])
    directory_path = "po_export_files"
    FileUtils.mkdir_p directory_path
    pending_po_indexes = [pending_po_indexes].flatten

    output_file_name = "total_status_by_po_code.xlsx"
    output_file_url = "#{directory_path}/#{output_file_name}"

    headers = headers = ["PO date", "PO#", "VENDOR", "CC CHARGE", "Total SHIPPED", "Total RECEIVED @ AMAZON", "SHIPMENTS", "AMAZON CREDIT"]
    xlsx_package = Axlsx::Package.new
    xlsx_package.use_autowidth = true
    work_book = xlsx_package.workbook
    header_style = work_book.styles.add_style({alignment: {horizontal: :center, vertical: :top, wrap_text: true}})

    work_book.add_worksheet(name: "Purchase Orders Recon Details") do |sheet|
      work_book.styles.fonts.first.name = 'Calibri'
      header_row = sheet.add_row headers, height: 50, b: true, sz: 10, a: true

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

      pending_po_indexes.each do |pending_po_index|
        puts "pending_po_index_id-------------------------------#{pending_po_index.id}"
        shipments = pending_po_index.pending_pos.map{ |pending_po| pending_po.work_orders_with_shipments.pluck("inbound_shipments.shipment_id")}.flatten.uniq.join(",")
        row = sheet.add_row ({
          "PO date" => pending_po_index.created_at,
          "PO#" => pending_po_index.po_code,
          "VENDOR" => pending_po_index.vendor.name,
          "CC CHARGE" => pending_po_index.pending_pos.sum{ |pending_po| pending_po.credit_charge },
          "Total SHIPPED" => pending_po_index.pending_pos.sum{ |pending_po| pending_po.shipped_to_amz_in_units },
          "Total RECEIVED @ AMAZON" => pending_po_index.pending_pos.sum{ |pending_po| pending_po.amz_received_quantity_in_units },
          "SHIPMENTS" => shipments.size > 0 ? shipments : "N/A",
          "AMAZON CREDIT" => pending_po_index.pending_pos.sum{ |pending_po| pending_po.amazon_credit }
        }.values), types: [nil, :string]
      end
    end

    File.write(output_file_url, xlsx_package.to_stream.read)

    file_name = if pending_po_indexes.count > 1
                  "Total-Stats-by-pocode-#{pending_po_indexes.count}.xlsx"
                else
                  "#{pending_po_indexes.first.formatted_po_name}-Recon.xlsx"
                end
    s3_object = S3_BUCKET.put_object({ key: file_name, body: open(output_file_url, 'rb'), acl: 'public-read'})
    s3_object.public_url
  end

end
