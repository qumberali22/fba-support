class GenerateFileOutputService
  require 'axlsx'

  def initialize(file_upload)
    @file_upload = file_upload
  end

  def generate_catalog_output
    directory_path = "output_files"
    FileUtils.mkdir_p directory_path

    headers = ["ASIN", "AMAZON UPC", "Cost", "Bundle Quantity", "Bundle Cost", "Case Quantity",
               "ESTIMATED amzn bundle cost", "ESTIMATED amazon bundle quantity", "ITEM NUMBER",
               "Supplier product description", "Amazon Product description", "Estimated Sales Monthly", "Sales Rank",
               "BuyBox Price", "Net Profit $USD", "ROI",
               "# Total Offers", "If Amazon is Selling", "FBA Fee",
               "Reference Offer", "Amazon Offers", "Storage Fee", "Complete FBA Fee",
               "Variable Closing Fee", "Comm. Pct",
               "Comm. Fee", "Inbound Shipping", "Prep Fee", "FBA Sellers",
               "# FBM Offers", "Lowest FBA Offer",
               "Lowest MFN Offer", "IsBuybox FBA", "Product Type", "Weigth", "Length", "Width", "Height",
               "Package Weight",
               "Package Length", "Package Width", "Package Height", "SIZE TIER", "Brand"]
    blue_header_indexes = [0, 1, 2, 3, 5, 6, 7, 8, 9, 13, 14]
    yellow_header_indexes = [4, 10, 11, 12, 16]
    id_type = @file_upload.entries.first.id_type
    id_values = @file_upload.entries.processed.map(&:id_value)
    asins = @file_upload. entries.processed.map(&:asin).uniq.reject(&:blank?)

    vendor_items = @file_upload.user.vendoritems.joins(:vendorasin).where(vendor_id: @file_upload.vendor.id, vendorasins: {id_type => id_values}).or(@file_upload.user.vendoritems.joins(:vendorasin).where(vendor_id: @file_upload.vendor.id, vendorasins: {asin: asins}))
    output_file_name = "#{@file_upload.file_name.gsub('.csv', '')}-#{@file_upload.id}-#{@file_upload.created_at.strftime("%d%m%Y")}.xlsx"
    output_file_url = "#{directory_path}/#{output_file_name}"

    xlsx_package = Axlsx::Package.new
    xlsx_package.use_autowidth = true
    work_book = xlsx_package.workbook

    blue_header_style = work_book.styles.add_style({alignment: {horizontal: :center, vertical: :top, wrap_text: true}, bg_color: "99CDFF"})
    yellow_header_style = work_book.styles.add_style({alignment: {horizontal: :center, vertical: :top, wrap_text: true}, bg_color: "FFFF09"})
    white_header_style = work_book.styles.add_style({alignment: {horizontal: :center, vertical: :top, wrap_text: true}})

    row_style                  = work_book.styles.add_style({alignment: {horizontal: :center, vertical: :top}})
    green_row_style            = work_book.styles.add_style({alignment: {horizontal: :center, vertical: :top}, bg_color: "BFF8CE"})
    green_cell_with_percentage = work_book.styles.add_style({alignment: {horizontal: :center, vertical: :top}, bg_color: "BFF8CE"})
    red_row_style              = work_book.styles.add_style({alignment: {horizontal: :center, vertical: :top}, bg_color: "F9C9C5"})
    extreme_red_row_style      = work_book.styles.add_style({alignment: {horizontal: :center, vertical: :top}, bg_color: "FE0000"})
    red_cell_with_percentage   = work_book.styles.add_style({alignment: {horizontal: :center, vertical: :top}, bg_color: "F9C9C5"})
    default_row_style          = work_book.styles.add_style({alignment: {horizontal: :center, vertical: :top}})
    red_cell_style             = work_book.styles.add_style({alignment: {horizontal: :center, vertical: :top}, fg_color: "E80F00", bg_color: "BFF8CE"})

    fba_seller_index = [26]
    amazon_selling_index = 17
    percentage_cells = [15]

    red_background_cells = [0, 1, 3, 8, 9, 12, 18]
    red_text_cells = [12, fba_seller_index].flatten
    yellow_text_cells = [12]
    always_green_cells = [12]
    roi_cell = 14

    work_book.add_worksheet(name: "Catalog Output") do |sheet|
      work_book.styles.fonts.first.name = 'Calibri'
      header_row = sheet.add_row headers, height: 100, b: true, sz: 10, a: true
      sheet.sheet_view.pane do |pane|
        pane.top_left_cell = "A2"
        pane.state = :frozen_split
        pane.y_split = 1
        pane.x_split = 0
        pane.active_pane = :bottom_right
      end

      header_row.cells.each_with_index do |header_cell, header_cell_index|
        if blue_header_indexes.include? header_cell_index
          header_cell.style = blue_header_style
        elsif yellow_header_indexes.include? header_cell_index
          header_cell.style = yellow_header_style
        else
          header_cell.style = white_header_style
        end
      end
      vendor_items.order("vendorasins.salespermonth DESC").each_with_index do |item, index|
        row_index_for_formula = index + 2
        formula_string = "=(N#{row_index_for_formula}-C#{row_index_for_formula}*D#{row_index_for_formula}-S#{row_index_for_formula}-Z#{row_index_for_formula}-V#{row_index_for_formula}-AA#{row_index_for_formula})"
        roi_formula = "#{formula_string}/(C#{row_index_for_formula}*D#{row_index_for_formula}) * 100"
        bundle_cost_formula = "=C#{row_index_for_formula}*D#{row_index_for_formula}"
        amazon_pack_cost_formula = "=C#{row_index_for_formula}*H#{row_index_for_formula}"
        commission_fee_formula = "=(Y#{row_index_for_formula}*N#{row_index_for_formula})"
        item_profit = item.excel_profit

        next unless item.vendorasin
        description = item.item_description.present? ? item.item_description : item.vendorasin.notes

        row = sheet.add_row [item.asin, item.vendorasin.upc || "-", item.catalog_cost.to_f, 1, bundle_cost_formula,
                             (item.case_quantity || 1), amazon_pack_cost_formula,
                             item.vendorasin.packagequantity.to_i, item.vendorsku,
                             FiltersService.remove_special_characters(description),
                             FiltersService.remove_special_characters(item.title),
                             item.vendorasin.salespermonth, item.vendorasin.salesrank,
                             item.vendorasin.buyboxprice.to_f, formula_string, roi_formula,
                             item.vendorasin.totaloffers, item.vendorasin.amazon_selling ? "AMZ" : "-",
                             item.vendorasin.fbafee, item.vendorasin.referenceoffer,
                             item.vendorasin.fbaoffers, item.vendorasin.current_storage_fee, item.complete_fba_fee,
                             item.vendorasin.variableclosingfee, "#{item.vendorasin.commissionpct.presence || 15}%",
                             commission_fee_formula, item.inbound_fee || 1, @file_upload.real_prep_fee ? item.prep_fee : item.vendorasin.calculate_prep_fee,
                             item.vendorasin.fbaoffers, item.vendorasin.fbmoffers,
                             item.vendorasin.lowestfbaoffer, item.vendorasin.lowestfbmoffer,
                             item.vendorasin.buy_box_seller, item.vendorasin.try(:product_type).try(:name),
                             item.vendorasin.weight, item.vendorasin.length, item.vendorasin.width,
                             item.vendorasin.height, item.vendorasin.packageweight,
                             item.vendorasin.packagelength, item.vendorasin.packagewidth,
                             item.vendorasin.packageheight, item.vendorasin.current_size_tier,
                             item.vendorasin.try(:brand).try(:name),
                             ], sz: 10
        if item_profit.zero?
          row.style = default_row_style
        else
          row.style = item_profit < 0 ? red_row_style : green_row_style
        end
        sheet.column_widths 12, 12, 10, 10, 10, 10, 10, 10, 10, 30, 30, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10 ,10, 10, 10, 10, 10, 10, 10, 15, 10, 10, 10, 10, 10, 10, 10
        row.cells.each_with_index do |cell, cell_index|
          cell.type = :string if red_background_cells.include?(cell_index)
          if always_green_cells.include?(cell_index)
            cell.style = green_row_style
          else
            if fba_seller_index.include?(cell_index)
              cell.style = red_cell_style
            elsif cell_index == amazon_selling_index
              cell.style = extreme_red_row_style if cell.value == "AMZ"
            elsif percentage_cells.include?(cell_index)
              cell.style = item_profit < 0 ? red_cell_with_percentage : green_cell_with_percentage
            else
              cell.style = red_cell_style if (item_profit < 0 and red_text_cells.include?(cell_index))
            end
          end
        end
      end
    end
    File.write(output_file_url, xlsx_package.to_stream.read)
    s3_object = S3_BUCKET.put_object({ key: @file_upload.generate_file_name, body: open(output_file_url, 'rb'), acl: 'public-read'})
    @file_upload.update(output_file_name: output_file_name, output_file_url: s3_object.public_url)
    s3_object.public_url
  end

  def self.generate_pos_xlsx(pending_po_indexes = [])
    directory_path = "po_export_files"
    FileUtils.mkdir_p directory_path
    pending_po_indexes = [pending_po_indexes].flatten

    output_file_name = "Recon.xlsx"
    output_file_url = "#{directory_path}/#{output_file_name}"

    xlsx_package = Axlsx::Package.new
    xlsx_package.use_autowidth = true
    work_book = xlsx_package.workbook
    header_style = work_book.styles.add_style({alignment: {horizontal: :center, vertical: :top, wrap_text: true}})
    data_array = []
    pending_po_indexes.each_with_index do |pending_po_index, index|
      pending_pos = pending_po_index.pending_pos.joins(vendoritem: [seller_sku: :vendorasin])
      next if pending_pos.blank?

      pending_pos.uniq.each_with_index do |pending_po, index|
        work_orders = pending_po.work_orders.by_new_flow.joins(inbound_shipment_item: :inbound_shipment).distinct
        if work_orders.present?
          work_orders.each do |work_order|
            order_row = work_order.export_for_xlsx
            order_row["CREDIT CHARGE"] = nil unless index.zero?
            data_array << order_row if order_row.present?
          end
        else
          po_row = pending_po.export_for_xlsx
          po_row["CREDIT CHARGE"] = nil unless index.zero?
          data_array << po_row if po_row.present?
        end
      end
    end

    work_book.add_worksheet(name: "PO Recon Totals") do |sheet|

      work_book.styles.fonts.first.name = 'Calibri'
      headers = ["PO Date", "PO #", "Vendor", "CC CHARGE", "Total PO Units", "Total PO Bundle", "Total PO Amount",
                 "Total Invoice Units", "Total Invoice Bundle", "Total Invoice Amount", "Total Recieved Units",
                 "Total Recieved Bundle", "Total Recieved Amount", "Total Shipped Units", "Total Shipped Bundle",
                 "Shipped Total", "Total RECEIVED Units @ AMAZON", "Total RECEIVED Bundles @ AMAZON", "Amazon Total",
                 "SHIPMENTS", "Amazon Credit", "Vendor Credit"]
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
        row = sheet.add_row ({
          "PO Date": pending_po_index.created_at.strftime("%d/%m/%Y"),
          "PO#": pending_po_index.po_code,
          "Vendor": pending_po_index.vendor&.name,
          "CC CHARGE": pending_po_index.credit_charge,
          "Total PO Units": pending_po_index.order_qty,
          "Total PO Bundle": pending_po_index.order_qty_in_bundle,
          "Total PO Amount": pending_po_index.order_cost,
          "Total Invoice Units": pending_po_index.total_on_invoice,
          "Total Invoice Bundle": pending_po_index.total_on_invoice_in_bundle,
          "Total Invoice Amount": pending_po_index.invoice_cost,
          "Total Recieved Units": pending_po_index.total_warehouse_received_quantity_in_units,
          "Total Recieved Bundle": pending_po_index.total_warehouse_received_quantity,
          "Total Recieved Amount": pending_po_index.warehouse_received_cost_in_units,
          "Total Shipped Units": pending_po_index.total_shipped_to_amz_in_units,
          "Total Shipped Bundle": pending_po_index.total_shipped_to_amz_in_bundles,
          "Shipped Total": pending_po_index.total_shipped_to_amz_cost,
          "Total RECEIVED Units @ AMAZON": pending_po_index.total_amz_received_quantity_in_units,
          "Total RECEIVED Bundles @ AMAZON": pending_po_index.total_amz_received_quantity,
          "Amazon Total": pending_po_index.amz_received_cost_in_units,
          "SHIPMENTS": pending_po_index.shipment_ids.presence || "N/A",
          "Amazon Credit": pending_po_index.pending_pos.sum{ |pending_po| pending_po.reimbursed.to_f },
          "Vendor Credit": pending_po_index.pending_pos.sum{ |pending_po| pending_po.vendor_credit }
        }.values), types: [nil, :string]
      end
    end

    work_book.add_worksheet(name: "PO Recon Total+AMZ Inventory") do |sheet|
      work_book.styles.fonts.first.name = 'Calibri'
      headers = ["PO Date", "PO #", "Vendor", "CC CHARGE", "Total PO Units", "Total PO Bundle", "Total PO Amount",
                 "Total Invoice Units", "Total Invoice Bundle", "Total Invoice Amount", "Total Recieved Units",
                 "Total Recieved Bundle", "Total Recieved Amount", "Total Shipped Units", "Total Shipped Bundle",
                 "Shipped Total", "Total RECEIVED Units @ AMAZON", "Total RECEIVED Bundles @ AMAZON", "Amazon Total",
                 "SHIPMENTS", "Amazon Credit", "Vendor Credit", "Total Inventory in Bundle", "Total Inventory Cost",
                 "Total Inventory with Sales Price", "Total Sold in Bundles", "Total Sold Cost", "Total Sales Amount",
                 "Missing Inventroy From Amazon", "Missing Inventroy From Amazon with cost",
                 "Missing Inventroy From Amazon with sales price", "Amazon Fee",
                 "Shipping Fee", "Prep Fee"]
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
        row = sheet.add_row ({
          "PO Date": pending_po_index.created_at.strftime("%d/%m/%Y"),
          "PO#": pending_po_index.po_code,
          "Vendor": pending_po_index.vendor&.name,
          "CC CHARGE": pending_po_index.credit_charge,
          "Total PO Units": pending_po_index.order_qty,
          "Total PO Bundle": pending_po_index.order_qty_in_bundle,
          "Total PO Amount": pending_po_index.order_cost,
          "Total Invoice Units": pending_po_index.total_on_invoice,
          "Total Invoice Bundle": pending_po_index.total_on_invoice_in_bundle,
          "Total Invoice Amount": pending_po_index.invoice_cost,
          "Total Recieved Units": pending_po_index.total_warehouse_received_quantity_in_units,
          "Total Recieved Bundle": pending_po_index.total_warehouse_received_quantity,
          "Total Recieved Amount": pending_po_index.warehouse_received_cost_in_units,
          "Total Shipped Units": pending_po_index.total_shipped_to_amz_in_units,
          "Total Shipped Bundle": pending_po_index.total_shipped_to_amz_in_bundles,
          "Shipped Total": pending_po_index.total_shipped_to_amz_cost,
          "Total RECEIVED Units @ AMAZON": pending_po_index.total_amz_received_quantity_in_units,
          "Total RECEIVED Bundles @ AMAZON": pending_po_index.total_amz_received_quantity,
          "Amazon Total": pending_po_index.amz_received_cost_in_units,
          "SHIPMENTS": pending_po_index.shipment_ids.presence || "N/A",
          "Amazon Credit": pending_po_index.pending_pos.sum{ |pending_po| pending_po.reimbursed.to_f },
          "Vendor Credit": pending_po_index.pending_pos.sum{ |pending_po| pending_po.vendor_credit },
          "Total Inventory in Bundle": pending_po_index.total_inventory_in_bundle,
          "Total Inventory Cost": pending_po_index.total_inventory_cost.round(2),
          "Total Inventory with Sales Price": pending_po_index.total_inventory_with_sales_price.round(2),
          "Total Sold in Bundles": pending_po_index.total_sold,
          "Total Sold Cost": pending_po_index.total_sold_cost.round(2),
          "Total Sales Amount": pending_po_index.total_sales_amount.round(2),
          "Missing Inventroy From Amazon": pending_po_index.total_missing_inventory_from_amz,
          "Missing Inventroy From Amazon with cost": pending_po_index.total_missing_inventory_from_amz_cost.round(2),
          "Missing Inventroy From Amazon with sales price": pending_po_index.total_missing_inventory_from_amz_sales_price.round(2),
          "Amazon Fee": pending_po_index.pending_pos.sum{ |pending_po| pending_po.total_amazon_fee_for_recon }.round(2),
          "Shipping Fee": pending_po_index.pending_pos.sum{ |pending_po| pending_po.total_shipping_fee_for_recon }.round(2),
          "Prep Fee": pending_po_index.pending_pos.sum{ |pending_po| pending_po.total_prep_fee_for_recon }.round(2),
        }.values), types: [nil, :string]
      end
    end

    work_book.add_worksheet(name: "PO ASIN Detailed with Shipments") do |sheet|
      work_book.styles.fonts.first.name = 'Calibri'
      headers = PendingPo::HEADERS_FOR_RECON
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
      grouped_data = data_array.group_by { |d| d.values_at("Item ID")}
      grouped_data.keys.each_with_index do |grouped_item, group_index|
        sub_item = grouped_data[grouped_item]
        uniq_by_shipment = sub_item.uniq{|p| p["FBA SHIPMENT #"]}
        sub_item.group_by { |d| d.values_at("FBA SHIPMENT #")}.keys.each_with_index do |item_wise_data, index|
          item_wise_data_item = sub_item.select{|data_item| data_item["FBA SHIPMENT #"] == item_wise_data.first}
          row = sheet.add_row ({
              "SKU Status" => item_wise_data_item.first["SKU Status"],
              "INVOICE NUMBER" => item_wise_data_item.first["INVOICE NUMBER"],
              "CREDIT CHARGE" => (item_wise_data_item.first["CREDIT CHARGE"] if index == 0 ),
              "Date" => item_wise_data_item.first["Date"],
              "PO#" => item_wise_data_item.first["PO#"],
              "Vendor" => item_wise_data_item.first["Vendor"],
              "Item ID" => item_wise_data_item.first["Item ID"],
              "Item name" => item_wise_data_item.first["Item name"],
              "Seller SKU" => item_wise_data_item.first["Seller SKU"],
              "ASIN" => item_wise_data_item.first["ASIN"],
              "VendorSKU" => item_wise_data_item.first["VendorSKU"],
              "Unit Price" => item_wise_data_item.first["Unit Price"],
              "Bundle" => item_wise_data_item.first["Bundle"],
              "Total order QTY" => ((sub_item.first["Total order QTY"]) if index == 0),
              "Total PO Bundle" => ((sub_item.first["Total order QTY in Bundles"]) if index == 0),
              "Total On Invoice QTY" => ((sub_item.first["Total On Invoice QTY"]) if index == 0),
              "Total Invoice Bundle" => ((sub_item.first["Total On Invoice QTY in Bundles"]) if index == 0),
              "Total Units Received To Warehouse" => item_wise_data_item.sum{|item| item["Total Units Received To Warehouse"].to_i},
              "Total Recieved Bundle" => item_wise_data_item.sum{|item| item["Total Received Bundles To Warehouse"].to_i},
              "Vendor Missing Units" => ((sub_item.first["Total On Invoice QTY"].to_i - sub_item.sum{|item| item["Total Units Received To Warehouse"].to_i}) if index == 0),
              "Total Vendor Missing Bundle" => ((sub_item.first["Total On Invoice QTY in Bundles"].to_i - sub_item.sum{|item| item["Total Received Bundles To Warehouse"].to_i}) if index == 0),
              "Vendor Missing Total Price" => (((sub_item.first["Total On Invoice QTY"].to_f - sub_item.sum{|item| item["Total Units Received To Warehouse"].to_i}) * sub_item.first["Unit Price"].to_f) if index == 0),
              "Corrective action" => item_wise_data_item.first["Corrective action"],
              "Total Units shipped to amazon" => item_wise_data_item.sum{|item| item["Total Units shipped to amazon"]},
              "Bundles shipped to Amazon" => item_wise_data_item.sum{|item| item["Bundles shipped to Amazon"]},
              "Warehouse Missing Units" => item_wise_data_item.sum{|item| item["Warehouse Missing Units"]},
              "Warehouse Missing Bundle" => item_wise_data_item.sum{|item| item["Warehouse Missing Bundle"]},
              "Warehouse Mising Total Price" => item_wise_data_item.sum{|item| item["Warehouse Mising Total Price"]},
              "FBA SHIPMENT #" => item_wise_data_item.first["FBA SHIPMENT #"],
              "Total Units Received to Amazon" => item_wise_data_item.first["Total Units Received to Amazon"],
              "Bundles Received to Amazon" => item_wise_data_item.first["Bundles Received to Amazon"],
              "Missing at Amazon Bundles" => item_wise_data_item.sum{|item| item["Bundles shipped to Amazon"].to_i} - item_wise_data_item.first["Bundles Received to Amazon"],
              "Missing at Amazon Units" => item_wise_data_item.sum{|item| item["Total Units shipped to amazon"].to_i} - item_wise_data_item.first["Total Units Received to Amazon"],
              "Amazon Total Price" => (item_wise_data_item.sum{|item| item["Total Units shipped to amazon"].to_i} - item_wise_data_item.first["Total Units Received to Amazon"]) * item_wise_data_item.first["Unit Price"],
              "Corrective action " => item_wise_data_item.first["Corrective action "],
              "Shipment Status " => item_wise_data_item.first["Shipment Status "],
              "NOTES" => item_wise_data_item.first["NOTES"],
              "Storage Units" => item_wise_data_item.sum{|item| item["Storage Units"]},
              "Vendor Credit" => item_wise_data_item.first["Vendor Credit"].to_f,
              "Amazon Credit" => item_wise_data_item.first["Amazon Credit"].to_f,
              "order total" => (sub_item.first["order total"].to_f if index == 0),
              "invoice total" => (sub_item.first["invoice total"].to_f if index == 0),
              "received total" => item_wise_data_item.sum{|item| item["received total"]}.to_f,
              "shipped total" => item_wise_data_item.sum{|item| item["shipped total"]}.to_f,
              "amazon total" => item_wise_data_item.first["amazon total"].to_f,
              "Storage total" => item_wise_data_item.first["Storage total"].to_f
            }.values), types: [nil, :string]
        end
      end
    end

    work_book.add_worksheet(name: "PO Recon ASINs") do |sheet|
      work_book.styles.fonts.first.name = 'Calibri'
      headers = PendingPo::HEADERS_FOR_RECON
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
      grouped_data = data_array.group_by { |d| d.values_at("Item ID")}
      grouped_data.keys.each_with_index do |grouped_item, group_index|
        sub_item = grouped_data[grouped_item]
        uniq_by_shipment = sub_item.uniq{|p| p["FBA SHIPMENT #"]}
        row = sheet.add_row ({
        "SKU Status" => sub_item.first["SKU Status"],
        "INVOICE NUMBER" => sub_item.first["INVOICE NUMBER"],
        "CREDIT CHARGE" => sub_item.first["CREDIT CHARGE"],
        "Date" => sub_item.first["Date"],
        "PO#" => sub_item.first["PO#"],
        "Vendor" => sub_item.first["Vendor"],
        "Item ID" => sub_item.first["Item ID"],
        "Item name" => sub_item.first["Item name"],
        "Seller SKU" => sub_item.first["Seller SKU"],
        "ASIN" => sub_item.first["ASIN"],
        "VendorSKU" => sub_item.first["VendorSKU"],
        "Unit Price" => sub_item.first["Unit Price"],
        "Bundle" => sub_item.first["Bundle"],
        "Total order QTY" => (sub_item.first["Total order QTY"]),
        "Total PO Bundle" => (sub_item.first["Total order QTY in Bundles"]),
        "Total On Invoice QTY" => (sub_item.first["Total On Invoice QTY"]),
        "Total Invoice Bundle" => (sub_item.first["Total On Invoice QTY in Bundles"]),
        "Total Units Received To Warehouse" => sub_item.sum{|item| item["Total Units Received To Warehouse"].to_i},
        "Total Recieved Bundle" => sub_item.sum{|item| item["Total Received Bundles To Warehouse"].to_i},
        "Vendor Missing Units" => (sub_item.first["Total On Invoice QTY"].to_i - sub_item.sum{|item| item["Total Units Received To Warehouse"].to_i}),
        "Total Vendor Missing Bundle" => (sub_item.first["Total On Invoice QTY in Bundles"].to_i - sub_item.sum{|item| item["Total Received Bundles To Warehouse"].to_i}),
        "Vendor Missing Total Price" => ((sub_item.first["Total On Invoice QTY"].to_f - sub_item.sum{|item| item["Total Units Received To Warehouse"].to_i}) * sub_item.first["Unit Price"].to_f),
        "Corrective action" => sub_item.first["Corrective action"],
        "Total Units shipped to amazon" => sub_item.sum{|item| item["Total Units shipped to amazon"]},
        "Bundles shipped to Amazon" => sub_item.sum{|item| item["Bundles shipped to Amazon"]},
        "Warehouse Missing Units" => sub_item.sum{|item| item["Warehouse Missing Units"]},
        "Warehouse Missing Bundle" => sub_item.sum{|item| item["Warehouse Missing Bundle"]},
        "Warehouse Mising Total Price" => sub_item.sum{|item| item["Warehouse Mising Total Price"]},
        "FBA SHIPMENT #" => sub_item.map{|s| s["FBA SHIPMENT #"]}.uniq.join(","),
        "Total Units Received to Amazon" => uniq_by_shipment.sum{|item| item["Total Units Received to Amazon"]},
        "Bundles Received to Amazon" => uniq_by_shipment.sum{|item| item["Bundles Received to Amazon"]},
        "Missing at Amazon Bundles" => sub_item.sum{|item| item["Bundles shipped to Amazon"].to_i} - uniq_by_shipment.sum{|item| item["Bundles Received to Amazon"]},
        "Missing at Amazon Units" => sub_item.sum{|item| item["Total Units shipped to amazon"].to_i} - uniq_by_shipment.sum{|item| item["Total Units Received to Amazon"]},
        "Amazon Total Price" => (sub_item.sum{|item| item["Total Units shipped to amazon"].to_i} - uniq_by_shipment.sum{|item| item["Total Units Received to Amazon"]}) * sub_item.first["Unit Price"],
        "Corrective action " => sub_item.first["Corrective action "],
        "Shipment Status " => sub_item.map{|s| s["Shipment Status "]}.uniq.join(","),
        "NOTES" => sub_item.first["NOTES"],
        "Storage Units" => sub_item.sum{|item| item["Storage Units"]},
        "Vendor Credit" => sub_item.first["Vendor Credit"].to_f,
        "Amazon Credit" => sub_item.first["Amazon Credit"].to_f,
        "order total" => sub_item.first["order total"].to_f,
        "invoice total" => sub_item.first["invoice total"].to_f,
        "received total" => sub_item.sum{|item| item["received total"]}.to_f,
        "shipped total" => sub_item.sum{|item| item["shipped total"]}.to_f,
        "amazon total" => uniq_by_shipment.sum{|item| item["amazon total"]},
        "Storage total" => sub_item.first["Storage total"].to_f
      }.values), types: [nil, :string]
      end
    end

    work_book.add_worksheet(name: "PO Recon ASINs+AMZ Inventory") do |sheet|
      work_book.styles.fonts.first.name = 'Calibri'
      headers = PendingPo::HEADERS_FOR_RECON + ["Total Inventory in Bundle",
        "Total Inventory Cost", "Total Inventory with Sales Price",
        "Total Sold in Bundles", "Total Sold Cost", "Total Sales Amount",
        "Missing Inventroy From Amazon", "Missing Inventroy From Amazon with cost",
        "Missing Inventroy From Amazon with sales price", "Amazon Fee",
        "Shipping Fee", "Prep Fee"]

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
      grouped_data = data_array.group_by { |d| d.values_at("Item ID")}
      grouped_data.keys.each_with_index do |grouped_item, group_index|
        sub_item = grouped_data[grouped_item]
        uniq_by_shipment = sub_item.uniq{|p| p["FBA SHIPMENT #"]}
        row = sheet.add_row ({
        "SKU Status" => sub_item.first["SKU Status"],
        "INVOICE NUMBER" => sub_item.first["INVOICE NUMBER"],
        "CREDIT CHARGE" => sub_item.first["CREDIT CHARGE"],
        "Date" => sub_item.first["Date"],
        "PO#" => sub_item.first["PO#"],
        "Vendor" => sub_item.first["Vendor"],
        "Item ID" => sub_item.first["Item ID"],
        "Item name" => sub_item.first["Item name"],
        "Seller SKU" => sub_item.first["Seller SKU"],
        "ASIN" => sub_item.first["ASIN"],
        "VendorSKU" => sub_item.first["VendorSKU"],
        "Unit Price" => sub_item.first["Unit Price"],
        "Bundle" => sub_item.first["Bundle"],
        "Total order QTY" => (sub_item.first["Total order QTY"]),
        "Total PO Bundle" => (sub_item.first["Total order QTY in Bundles"]),
        "Total On Invoice QTY" => (sub_item.first["Total On Invoice QTY"]),
        "Total Invoice Bundle" => (sub_item.first["Total On Invoice QTY in Bundles"]),
        "Total Units Received To Warehouse" => sub_item.sum{|item| item["Total Units Received To Warehouse"].to_i},
        "Total Recieved Bundle" => sub_item.sum{|item| item["Total Received Bundles To Warehouse"].to_i},
        "Vendor Missing Units" => (sub_item.first["Total On Invoice QTY"].to_i - sub_item.sum{|item| item["Total Units Received To Warehouse"].to_i}),
        "Total Vendor Missing Bundle" => (sub_item.first["Total On Invoice QTY in Bundles"].to_i - sub_item.sum{|item| item["Total Received Bundles To Warehouse"].to_i}),
        "Vendor Missing Total Price" => ((sub_item.first["Total On Invoice QTY"].to_f - sub_item.sum{|item| item["Total Units Received To Warehouse"].to_i}) * sub_item.first["Unit Price"].to_f),
        "Corrective action" => sub_item.first["Corrective action"],
        "Total Units shipped to amazon" => sub_item.sum{|item| item["Total Units shipped to amazon"]},
        "Bundles shipped to Amazon" => sub_item.sum{|item| item["Bundles shipped to Amazon"]},
        "Warehouse Missing Units" => sub_item.sum{|item| item["Warehouse Missing Units"]},
        "Warehouse Missing Bundle" => sub_item.sum{|item| item["Warehouse Missing Bundle"]},
        "Warehouse Mising Total Price" => sub_item.sum{|item| item["Warehouse Mising Total Price"]},
        "FBA SHIPMENT #" => sub_item.map{|s| s["FBA SHIPMENT #"]}.uniq.join(","),
        "Total Units Received to Amazon" => uniq_by_shipment.sum{|item| item["Total Units Received to Amazon"]},
        "Bundles Received to Amazon" => uniq_by_shipment.sum{|item| item["Bundles Received to Amazon"]},
        "Missing at Amazon Bundles" => sub_item.sum{|item| item["Bundles shipped to Amazon"].to_i} - uniq_by_shipment.sum{|item| item["Bundles Received to Amazon"]},
        "Missing at Amazon Units" => sub_item.sum{|item| item["Total Units shipped to amazon"].to_i} - uniq_by_shipment.sum{|item| item["Total Units Received to Amazon"]},
        "Amazon Total Price" => (sub_item.sum{|item| item["Total Units shipped to amazon"].to_i} - uniq_by_shipment.sum{|item| item["Total Units Received to Amazon"]}) * sub_item.first["Unit Price"],
        "Corrective action " => sub_item.first["Corrective action "],
        "Shipment Status " => sub_item.map{|s| s["Shipment Status "]}.uniq.join(","),
        "NOTES" => sub_item.first["NOTES"],
        "Storage Units" => sub_item.sum{|item| item["Storage Units"]},
        "Vendor Credit" => sub_item.first["Vendor Credit"].to_f,
        "Amazon Credit" => sub_item.first["Amazon Credit"].to_f,
        "order total" => sub_item.first["order total"].to_f,
        "invoice total" => sub_item.first["invoice total"].to_f,
        "received total" => sub_item.sum{|item| item["received total"]}.to_f,
        "shipped total" => sub_item.sum{|item| item["shipped total"]}.to_f,
        "amazon total" => uniq_by_shipment.sum{|item| item["amazon total"]},
        "Storage total" => sub_item.first["Storage total"].to_f,
        "Total Inventory in Bundle" => sub_item.first["total inventory in bundle"],
        "Total Inventory Cost" => sub_item.first["total inventory cost"]&.round(2),
        "Total Inventory with Sales Price" => sub_item.first["total inventory with sales_price"]&.round(2),
        "Total Sold in Bundles" => sub_item.sum{|item| item["total sold in bundle"]},
        "Total Sold Cost" => sub_item.sum{|item| item["total sold cost"]}.round(2),
        "Total Sales Amount" => sub_item.sum{|item| item["total sales amount"]}.round(2),
        "Missing Inventroy From Amazon": sub_item.first["missing inventroy from amazon"],
        "Missing Inventroy From Amazon with cost": sub_item.first["missing inventroy from amazon with cost"].round(2),
        "Missing Inventroy From Amazon with sales price": sub_item.first["missing inventroy from amazon with sales price"].round(2),
        "Amazon Fee" => sub_item.first["amazon fee"].round(2),
        "Shipping Fee" => sub_item.first["shipping fee"].round(2),
        "Prep Fee" => sub_item.first["prep fee"].round(2)
      }.values), types: [nil, :string]
      end
    end

    File.write(output_file_url, xlsx_package.to_stream.read)

    file_name = if pending_po_indexes.count > 1
                  "Combined-Recon-#{pending_po_indexes.count}.xlsx"
                else
                  "#{pending_po_indexes.first.formatted_po_name}-Recon.xlsx"
                end
    s3_object = S3_BUCKET.put_object({ key: file_name, body: open(output_file_url, 'rb'), acl: 'public-read'})
    s3_object.public_url
  end

  def self.parse_po_information(final_data)
    final_data.each do |data_set|
      pending_po_indices = PendingPoIndex.where(order_id: data_set["order_id"])
      ppo_ids = pending_po_indices.joins(:pending_pos).pluck("pending_pos.id").uniq
      pos = PendingPo.where(id: ppo_ids).includes(:pending_po_index, vendoritem: [vendor: :user]).includes(work_orders: [inbound_shipment_item: [shipment_invoice_items: :shipment_invoice]])
      detail_data(pos, data_set)
      invoice_order = OrderInvoice.find_by_order_id(data_set["order_id"])
      data_set["distro_cost"] = pending_po_indices.map { |ppoi| catculate_distro_cost(ppoi) }.sum
      data_set["distro_received_cost"] = pending_po_indices.map { |ppoi| catculate_distro_cost(ppoi, 'received') }.sum
      data_set["charged_amount"] = pending_po_indices.map { |ppoi| ppoi.charged_amount.to_f }.sum
      data_set["invoice_file_url"] = invoice_order&.file_url
      data_set["invoice_order"] = invoice_order
    end
    final_data
  end

  def self.single_order_po_information(order_data)
    pending_po_indices= PendingPoIndex.where(order_id: order_data["order_id"])
    ppo_ids = pending_po_indices.joins(:pending_pos).pluck("pending_pos.id").uniq
    pos = PendingPo.where(id: ppo_ids).includes(:pending_po_index, vendoritem: [vendor: :user]).includes(work_orders: [inbound_shipment_item: [shipment_invoice_items: :shipment_invoice]])
    detail_data(pos, order_data)
    invoice_order = OrderInvoice.find_by_order_id(order_data["order_id"])
    order_data["invoice_file_url"] = invoice_order&.file_url
    order_data["invoice_order"] = invoice_order
    order_data["charged_amount"] = pending_po_indices.map { |ppoi| ppoi.charged_amount.to_f }.sum
    order_data
  end

  def self.parse_po_information_ppoi_base(final_data)
    final_data.each do |data_set|
      data_set.delete("id")
      ppoi = PendingPoIndex.find_by_id(data_set["pending_po_index_id"])
      ppoi_detail_data(ppoi, data_set)
    end
    final_data
  end

  def self.ppoi_detail_data(ppoi, data_set)
    pos = ppoi.pending_pos.includes(:pending_po_index, vendoritem: [vendor: :user]).includes(work_orders: [inbound_shipment_item: [shipment_invoice_items: :shipment_invoice]])
    detail_data(pos, data_set)
    data_set["pending_po_index_id"] = ppoi.id
    data_set["fulfilled_to_work_order"] = ppoi.fulfilled_to_work_order
    data_set["charged"] = ppoi.charged
    data_set["charged_amount"] = ppoi.charged_amount
    data_set["charged_by_card"] = ppoi.charged_by_card
    data_set["credit_used"] = ppoi.credit_used
    data_set["credit_issued"] = ppoi.credit_issued
    data_set["warehouse_received_amount"] = ppoi.warehouse_received_amount
    data_set["pending_status"] = ppoi.pending_status
    data_set["charged_at"] = ppoi.charged_at
    data_set["sales_confirmation_sent_at"] = ppoi.sales_confirmation_sent_at
    data_set["invoice_approved_at"] = ppoi.invoice_approved_at
    data_set["invoice_urls"] = ppoi.invoice_urls
    data_set["distro_cost"] = catculate_distro_cost(ppoi)
    data_set["distro_received_cost"] = catculate_distro_cost(ppoi, 'received')
    data_set["is_credit_added"] = ppoi.is_credit_added
    data_set["is_skip_surcharge"] = ppoi.is_skip_surcharge
    company_address = ppoi.company_address
    data_set["ship_to"] = {id: company_address&.id, title: company_address&.title}
    vendor = ppoi.vendor
    user = vendor.user
    data_set["ship_to_addresses"] = ppoi.current_ship_to_addresses(user).map { |address| {id: address["id"], title: address["title"]} }
    data_set["vendor"] = {id: vendor.id, name: vendor.name}
    data_set["user"] = {id: user.id, name: user.full_name, company: user.company&.name, credit_amount: user.credit_amount, distro_stripe_id: user.distro_stripe_id }
    data_set
  end

  def self.catculate_distro_cost(ppoi, cost_type = 'order')
    order_cost = 0.0
    ppoi.pending_pos.each do |ppo|
      order_cost += ppo.distro_cost.to_f * ((cost_type == 'received') ? ppo.received_quantity.to_i : ppo.order_quantity.to_i)
    end
    order_cost.round(2)
  end

  def self.pick_data(pending_pos)
    ppos = []
    pending_pos.each do |ppo|
      title = ppo.vendoritem.seller_sku&.item_name || ppo.vendoritem.vendorasin.name || ppo.vendoritem.vendortitle
      ppos << {id: ppo.id, distro_cost: ppo.distro_cost, seller_sku: {id: ppo.vendoritem.seller_sku&.id, sku: ppo.vendoritem.seller_sku&.sku, item_name: ppo.vendoritem.seller_sku.present? ? title : ppo.vendoritem.seller_sku&.item_name }, asin: ppo.vendoritem.vendorasin&.asin }
    end
    ppos
  end

  def self.detail_data(pos, data_set)
    data_set["charged_quantity"] = pos.where.not(shipment_invoices: {paid_date: nil}).sum('outbound_shipments.in_shipment_quantity * shipment_invoice_items.quantity_in_case')
    data_set["charged_cost"] = pos.where.not(shipment_invoices: {paid_date: nil}).sum('outbound_shipments.in_shipment_quantity * shipment_invoice_items.cost * shipment_invoice_items.quantity_in_case')
    data_set["invoiced_quantity"] = data_set["invoiced_quantity"].to_f
    data_set["invoiced_cost"] = data_set["invoiced_cost"].to_f
    data_set["warehouse_received_quantity_in_units"] = pos.sum(&:warehouse_received_quantity_in_units)
    data_set["warehouse_received_cost_in_units"] = pos.sum(&:warehouse_received_cost_in_units).to_f
    data_set["warehouse_received_profit"] = ((data_set["warehouse_received_cost_in_units"].nil? ? 0 : data_set["warehouse_received_cost_in_units"])  * data_set["warehouse_received_quantity_in_units"]) - (data_set["warehouse_received_quantity_in_units"] * (pos.sum(&:warehouse_received_distro_cost_in_units).nil? ? 0 : pos.sum(&:warehouse_received_distro_cost_in_units).to_f) ).to_f
    data_set["warehouse_pending_quantity_in_units"] = pos.sum(&:warehouse_pending_quantity_in_units)
    data_set["warehouse_pending_cost_in_units"] = pos.sum(&:warehouse_pending_cost_in_units).to_f
    data_set["shipped_to_amz_in_units"] = pos.sum(&:shipped_to_amz_in_units)
    data_set["shipped_to_amz_cost_in_units"] = pos.sum(&:shipped_to_amz_cost_in_units)
    byebug
    data_set["warehouse_shipped_profit"] = ((data_set["shipped_to_amz_in_units"].nil? ? 0 : data_set["shipped_to_amz_in_units"]) * data_set["shipped_to_amz_cost_in_units"]) - (data_set["shipped_to_amz_in_units"] * ( pos.sum(&:shipped_to_amz_distro_cost_in_units).nil? ? 0 : pos.sum(&:shipped_to_amz_distro_cost_in_units).to_f )).to_f
    data_set["amz_received_quantity_in_units"] = pos.sum(&:amz_received_quantity_in_units)
    data_set["amz_received_cost_in_units"] = pos.sum(&:amz_received_cost_in_units)
    data_set["amz_received_profit"] = (data_set["amz_received_quantity_in_units"].to_f * data_set["amz_received_cost_in_units"]) - (data_set["amz_received_quantity_in_units"].to_f * pos.sum(&:amz_received_distro_cost_in_units)).to_f
  end

  def self.generate_shipments_export(shipments = [])
    directory_path = "shipment_export_files"
    FileUtils.mkdir_p directory_path

    headers = ["Date Recieved", "Purchase order #", "Invoice Number", "Parent Sku", "ShipmentID", "Units In A Box", "Label Number", "Expiration Date", "Eaches Ordered", "Eaches Received", "How Sold", "Vendor", "Seller Sku", "ASIN", "Item Description"]
    xlsx_package = Axlsx::Package.new
    xlsx_package.use_autowidth = true
    work_book = xlsx_package.workbook
    header_style = work_book.styles.add_style({alignment: {horizontal: :center, vertical: :top, wrap_text: true}})

    possibilities = [('A'..'Z'), (1..9)].map(&:to_a).flatten
    random_str = (0...10).map { possibilities[rand(possibilities.length)] }.join
    output_file_name = "#{random_str}-shipments.xlsx"
    output_file_url = "#{directory_path}/#{output_file_name}"

    work_book.add_worksheet(name: "Shipments Information") do |sheet|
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

      shipments.each do |shipment|
        shipment.inbound_shipment_items.joins(:outbound_shipments).order('outbound_shipments.label_index ASC').distinct.each do |item|
          work_orders = item.outbound_shipments.by_new_flow.order(label_index: :asc)
          next if work_orders.blank?

          work_orders.each do |work_order|
            order_row = {
              date_received: work_order.created_at.to_date,
              purchase_order_number: work_order.po_code,
              invoice_number: work_order.invoice_number,
              parent_sku: work_order&.vendoritem.upc,
              shipment_id: item.inbound_shipment.shipment_id,
              units_in_a_box: work_order.received_quantity,
              label_number: work_order.box_label_index,
              expiration_date: work_order.expired_date,
              eaches_ordered: work_order.workable.order_quantity,
              eaches_received: work_order.received_quantity_in_units,
              how_sold: work_order.received_quantity,
              vendor: work_order.vendor_name,
              sku: work_order.sku,
              asin: work_order.asin,
              item_description: work_order.title_name
            }
            sheet.add_row order_row.values
          end
        end
      end
    end

    File.write(output_file_url, xlsx_package.to_stream.read)

    s3_object = S3_BUCKET.put_object({ key: output_file_name, body: open(output_file_url, 'rb'), acl: 'public-read'})
    s3_object.public_url

  end

  def self.row_for_recon(sub_item, item_wise_data_item, index = 0, use_sub_item_data = false)
    main_item = use_sub_item_data ? item_wise_data_item : sub_item
    secondary_item = use_sub_item_data ? sub_item : main_item
    return ({
      "SKU Status" => main_item.first["SKU Status"],
      "INVOICE NUMBER" => main_item.first["INVOICE NUMBER"],
      "CREDIT CHARGE" => (main_item.first["CREDIT CHARGE"] if index == 0),
      "Date" => main_item.first["Date"],
      "PO#" => main_item.first["PO#"],
      "Vendor" => main_item.first["Vendor"],
      "Item ID" => main_item.first["Item ID"],
      "Item name" => main_item.first["Item name"],
      "Seller SKU" => main_item.first["Seller SKU"],
      "ASIN" => main_item.first["ASIN"],
      "VendorSKU" => main_item.first["VendorSKU"],
      "Unit Price" => main_item.first["Unit Price"],
      "Bundle" => main_item.first["Bundle"],
      "Total order QTY" => ((main_item.first["Total order QTY"]) if index == 0),
      "Total On Invoice QTY" => ((main_item.first["Total On Invoice QTY"]) if index == 0),
      "Total Units Received To Warehouse" => main_item.sum{|item| item["Total Units Received To Warehouse"].to_i},
      "Vendor Missing Units" => ((secondary_item.first["Total On Invoice QTY"].to_i - secondary_item.sum{|item| item["Total Units Received To Warehouse"].to_i}) if index == 0),
      "Vendor Missing Total Price" => (((secondary_item.first["Total On Invoice QTY"].to_f - secondary_item.sum{|item| item["Total Units Received To Warehouse"].to_i}) * sub_item.first["Unit Price"].to_f) if index == 0),
      "Corrective action" => main_item.first["Corrective action"],
      "Total Units shipped to amazon" => main_item.sum{|item| item["Total Units shipped to amazon"]},
      "Bundles shipped to Amazon" => main_item.sum{|item| item["Bundles shipped to Amazon"]},
      "Warehouse Missing Units" => main_item.sum{|item| item["Warehouse Missing Units"]},
      "Warehouse Mising Total Price" => main_item.sum{|item| item["Warehouse Mising Total Price"]},
      "FBA SHIPMENT #" => main_item.first["FBA SHIPMENT #"],
      "Total Units Received to Amazon" => main_item.first["Total Units Received to Amazon"],
      "Bundles Received to Amazon" => main_item.first["Bundles Received to Amazon"],
      "Missing at Amazon Bundles" => main_item.sum{|item| item["Bundles shipped to Amazon"].to_i} - main_item.first["Bundles Received to Amazon"],
      "Missing at Amazon Units" => main_item.sum{|item| item["Total Units shipped to amazon"].to_i} - main_item.first["Total Units Received to Amazon"],
      "Amazon Total Price" => (main_item.sum{|item| item["Total Units shipped to amazon"].to_i} - main_item.first["Total Units Received to Amazon"]) * main_item.first["Unit Price"],
      "Corrective action " => main_item.first["Corrective action "],
      "Shipment Status " => main_item.first["Shipment Status "],
      "NOTES" => main_item.first["NOTES"],
      "Storage Units" => main_item.sum{|item| item["Storage Units"]},
      "Vendor Credit" => main_item.first["Vendor Credit"].to_f,
      "Amazon Credit" => main_item.first["Amazon Credit"].to_f,
      "invoice total" => (secondary_item.first["invoice total"].to_f if index == 0),
      "received total" => main_item.sum{|item| item["received total"]}.to_f,
      "shipped total" => main_item.sum{|item| item["shipped total"]}.to_f,
      "amazon total" => main_item.first["amazon total"].to_f,
      "Storage total" => main_item.first["Storage total"].to_f
    }.values)
  end

  def self.vendors_by_vendorasin(final_data, order_id)
    final_data.each do |data_set|
      ppos = PendingPo.joins(:pending_po_index, :vendoritem).where(pending_po_indices: {order_id: order_id}).where(vendoritems: {vendorasin_id: data_set["id"]})
      data_set["vendorskus"] = ppos.pluck("vendoritems.vendorsku").reject(&:blank?)
      data_set["pending_po_costs"] = ppos.pluck("cost").reject(&:blank?)
      data_set["distro_cost"] = AsinWithCost.find_by(order_id: order_id, vendorasin_id: data_set["id"])
      data_set["received_quantity"] = ppos.sum(:received_quantity)
      data_set["shipped_to_amz_quantity"] = ppos.sum(&:shipped_to_amz_in_units)
      data_set["amz_received_quantity"] = ppos.sum(&:amz_received_quantity_in_units)
    end
    final_data
  end

end
