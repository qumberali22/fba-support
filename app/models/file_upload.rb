# == Schema Information
#
# Table name: file_uploads
#
#  id                               :integer          not null, primary key
#  file_name                        :string(255)
#  file_url                         :string(255)
#  output_file_url                  :string(255)
#  output_file_name                 :string(255)
#  user_id                          :integer
#  vendor_id                        :integer
#  created_at                       :datetime         not null
#  updated_at                       :datetime         not null
#  last_processed_at                :datetime
#  status                           :string(255)
#  progress                         :integer          default(0)
#  error_message                    :string(255)
#  matching_last_processed_at       :datetime
#  lowest_price_last_processed_at   :datetime
#  competitive_last_processed_at    :datetime
#  estimate_fee_last_processed_at   :datetime
#  scraping_last_processed_at       :datetime
#  est_sale_last_processed_at       :datetime
#  last_file_finalize_processed_at  :datetime
#  outer_category_last_processed_at :datetime
#
# Indexes
#
#  index_file_uploads_on_status     (status)
#  index_file_uploads_on_user_id    (user_id)
#  index_file_uploads_on_vendor_id  (vendor_id)
#

#  id                             :integer          not null, primary key
#  file_name                      :string(255)
#  file_url                       :string(255)
#  output_file_url                :string(255)
#  output_file_name               :string(255)
#  user_id                        :integer
#  vendor_id                      :integer
#  created_at                     :datetime         not null
#  updated_at                     :datetime         not null
#  last_processed_at              :datetime
#  status                         :string(255)
#  progress                       :integer          default(0)
#  error_message                  :string(255)
#  matching_last_processed_at     :datetime
#  lowest_price_last_processed_at :datetime
#  competitive_last_processed_at  :datetime
#  estimate_fee_last_processed_at :datetime
#  scraping_last_processed_at     :datetime
#  est_sale_last_processed_at     :datetime

#
# Indexes
#
#  index_file_uploads_on_status     (status)
#  index_file_uploads_on_user_id    (user_id)
#  index_file_uploads_on_vendor_id  (vendor_id)
#

class FileUpload < ApplicationRecord
  require 'axlsx'

  scope :processable, -> { where(output_file_url: nil, error_message: nil) }

  has_many :file_upload_entries
  has_many :entries, through: :file_upload_entries
  belongs_to :user
  belongs_to :vendor

  def as_json(attrs = {})
    super.tap do |hash|
      hash["vendor"] = vendor
      hash["user"] = user
      hash["processing_entries"] = count_by_status("processing")
      hash["processed_entries"] = count_by_status("processed")
      hash["errored_entries"] = count_by_status("error")
      hash["current_progress"] = current_progress
    end
  end

  def set_progress_according_to_step(current_step)
    step = if current_step == "Initiate"
            0.5
           elsif current_step == "FetchMatchingProductDataService"
             1
           elsif current_step == "FetchLowestPriceListingService"
             2
           elsif current_step == "FetchCompetitivePricingDataService"
             3
           elsif current_step == "FetchFeeEstimateService"
             4
           elsif current_step == "SavingVendorItems"
             5
           end
    update(progress: (20 * step).to_i)
  end

  def count_by_status(status)
    entries.where(status: status).count
  end

  def generate_csv
    directory_name = "output_files"
    Dir.mkdir(directory_name) unless File.exists?(directory_name)
    headers = ["ASIN", "AMAZON UPC", "YOUR PRICE", "BuyBox Price", "Item Name", "Product Description", "Brand", "Sales Rank", "Package Quantity", "Reference Offer", "Reference Offer Type", "Amazon Offers", "FBA Fee", "Storage Fee", "Variable Closing Fee", "Comm. Pct", "Comm. Fee", "Inbound Shipping", "Profit", "Est Sales/Month", "# Total Offers", "# FBA Offers", "# FBM Offers", "Lowest FBA Offer", "Lowest MFN Offer", "IsBuybox FBA", "Product Type", "Ranked Category", "Weigth", "Length", "Width", "Height", "Package Weight", "Package Length", "Package Width", "Package Height", "SIZE TIER", "Amazon Selling"]

    book = Spreadsheet::Workbook.new title: "Catalog"
    sheet = book.create_worksheet name: "Catalog File Upload’s Output"

    blue_header_format = Spreadsheet::Format.new align: :top, horizontal_align: :center, vertical_align: :top, font: Spreadsheet::Font.new("Calibri (Body)", size: 8, bold: true), pattern_fg_color: :builtin_cyan, pattern: 1
    yellow_header_format = Spreadsheet::Format.new align: :top, horizontal_align: :center, vertical_align: :top, font: Spreadsheet::Font.new("Calibri (Body)", size: 8, bold: true), pattern_fg_color: :builtin_yellow, pattern: 1
    no_format = Spreadsheet::Format.new align: :top, horizontal_align: :center, vertical_align: :top, font: Spreadsheet::Font.new("Calibri (Body)", size: 8, bold: true)
    row_format = Spreadsheet::Format.new horizontal_align: :center, vertical_align: :bottom, font: Spreadsheet::Font.new("Calibri (Body)", size: 8)

    blue_indexes = [0, 1, 2, 4, 19, 9, 12, 6]
    yellow_indexes = [3, 18, 20, 7]

    headers.each_with_index do |header, index|
      if index == 0
        (0..(headers.count)).each do |header_index|
          if blue_indexes.include?(header_index)
            sheet.row(0).set_format(header_index, blue_header_format)
          elsif yellow_indexes.include?(header_index)
            sheet.row(0).set_format(header_index, yellow_header_format)
          else
            sheet.row(0).set_format(header_index, no_format)
          end
        end
        sheet.row(0).set_format(0, blue_header_format)
        sheet.row(0).height = 50
      end
      sheet.column(index).width = 12
      sheet.row(0).push header
    end

    id_type = entries.first.id_type
    id_values = entries.processed.map(&:id_value)
    asins = entries.processed.map(&:asin).uniq.reject(&:blank?)

    vendor_items = user.vendoritems.joins(:vendorasin).where(vendor_id: vendor.id, vendorasins: {id_type => id_values}).or(user.vendoritems.joins(:vendorasin).where(vendor_id: vendor.id, vendorasins: {asin: asins}))
    output_file_name = "#{file_name.gsub('.csv', '')}-#{id}-#{created_at.strftime("%d%m%Y")}.xls"
    output_file_url = "#{Rails.root}/output_files/#{output_file_name}"

    row_num = 1
    vendor_items.all.each_with_index do |item|
      next unless item.vendorasin
      description = item.item_description.present? ? item.item_description : item.vendorasin.notes
      sheet.row(row_num).default_format = row_format
      sheet.row(row_num).push Spreadsheet::Link.new("https://www.amazon.com/dp/#{item.asin}", item.asin)
      sheet.row(row_num).push item.vendorasin.upc
      sheet.row(row_num).push item.cost.to_f
      sheet.row(row_num).push item.vendorasin.buyboxprice
      sheet.row(row_num).push FiltersService.remove_special_characters(item.title)
      sheet.row(row_num).push FiltersService.remove_special_characters(description)
      sheet.row(row_num).push item.vendorasin.try(:brand).try(:name)
      sheet.row(row_num).push item.vendorasin.salesrank
      sheet.row(row_num).push item.packcount
      sheet.row(row_num).push item.vendorasin.referenceoffer
      sheet.row(row_num).push item.vendorasin.referenceoffertype
      sheet.row(row_num).push item.vendorasin.fbaoffers
      sheet.row(row_num).push item.vendorasin.fbafee
      sheet.row(row_num).push item.vendorasin.storagefee
      sheet.row(row_num).push item.vendorasin.variableclosingfee
      sheet.row(row_num).push item.vendorasin.commissionpct
      sheet.row(row_num).push item.vendorasin.commissiionfee
      sheet.row(row_num).push item.vendorasin.inboundshipping
      sheet.row(row_num).push item.profit
      sheet.row(row_num).push item.vendorasin.salespermonth
      sheet.row(row_num).push item.vendorasin.totaloffers
      sheet.row(row_num).push item.vendorasin.fbaoffers
      sheet.row(row_num).push item.vendorasin.fbmoffers
      sheet.row(row_num).push item.vendorasin.lowestfbaoffer
      sheet.row(row_num).push item.vendorasin.lowestfbmoffer
      sheet.row(row_num).push item.vendorasin.isbuyboxfba
      sheet.row(row_num).push item.vendorasin.try(:product_type).try(:name)
      sheet.row(row_num).push item.vendorasin.try(:raked_category).try(:name)
      sheet.row(row_num).push item.vendorasin.weight
      sheet.row(row_num).push item.vendorasin.length
      sheet.row(row_num).push item.vendorasin.width
      sheet.row(row_num).push item.vendorasin.height
      sheet.row(row_num).push item.vendorasin.packageweight
      sheet.row(row_num).push item.vendorasin.packagelength
      sheet.row(row_num).push item.vendorasin.packagewidth
      sheet.row(row_num).push item.vendorasin.packageheight
      sheet.row(row_num).push item.vendorasin.current_size_tier
      sheet.row(row_num).push item.vendorasin.amazon_selling
      row_num +=1
    end

    csv_output = book.write output_file_url
    s3_object = S3_BUCKET.put_object({ key: generate_file_name, body: open(output_file_url, 'rb'), acl: 'public-read'})
    update(output_file_name: output_file_name, output_file_url: s3_object.public_url)
    s3_object.public_url
  end

  def current_progress
    return 100 if output_file_url.present?

    total = entries.count
    done  = entries.where(service_status: "7").count
    return 0 if total == 0 and done == 0

    entry_percentage = 5
    percentage = ((done.to_f / total.to_f) * 100)
    percentage == 100 ? percentage : entry_percentage + percentage
    percentage == 100 ? (percentage - 10).to_i : percentage.to_i
  end

  def generate_file_name
    "#{file_name.gsub('.csv', '')}-#{id}-#{created_at.strftime("%d%m%Y")}.xlsx"
  end

  def generate_xlsx
    directory_name = "output_files"
    Dir.mkdir(directory_name) unless File.exists?(directory_name)

    headers = ["ASIN", "AMAZON UPC", "COST", "Package Quantity", "ITEM NUMBER", "Product Description", "Item Name", "Est Sales/Month", "BuyBox Price", "Profit", "# Total Offers", "Amazon Selling", "FBA Fee", "Brand", "Sales Rank",
               "Reference Offer", "Reference Offer Type",
              "Amazon Offers", "Storage Fee", "Variable Closing Fee",
              "Comm. Pct", "Comm. Fee", "Inbound Shipping",
              "# FBA Offers", "# FBM Offers",
              "Lowest FBA Offer", "Lowest MFN Offer", "IsBuybox FBA", "Product Type",
              "Ranked Category", "Weigth", "Length", "Width", "Height", "Package Weight",
              "Package Length", "Package Width", "Package Height", "SIZE TIER"]
    blue_header_indexes = [0, 1, 2, 6, 7, 11, 12]
    yellow_header_indexes = [3, 8, 9, 10, 14]
    id_type = entries.first.id_type
    id_values = entries.processed.map(&:id_value)
    asins = entries.processed.map(&:asin).uniq.reject(&:blank?)

    vendor_items = user.vendoritems.joins(:vendorasin).where(vendor_id: vendor.id, vendorasins: {id_type => id_values}).or(user.vendoritems.joins(:vendorasin).where(vendor_id: vendor.id, vendorasins: {asin: asins}))
    output_file_name = "#{file_name.gsub('.csv', '')}-#{id}-#{created_at.strftime("%d%m%Y")}.xlsx"
    output_file_url = "#{Rails.root}/output_files/#{output_file_name}"

    xlsx_package = Axlsx::Package.new
    work_book = xlsx_package.workbook

    blue_header_style = work_book.styles.add_style({alignment: {horizontal: :center, vertical: :top, wrap_text: true}, bg_color: "99CDFF"})
    yellow_header_style = work_book.styles.add_style({alignment: {horizontal: :center, vertical: :top, wrap_text: true}, bg_color: "FFFF09"})
    white_header_style = work_book.styles.add_style({alignment: {horizontal: :center, vertical: :top, wrap_text: true}})

    row_style = work_book.styles.add_style({})
    green_row_style = work_book.styles.add_style({bg_color: "BFF8CE"})
    red_row_style = work_book.styles.add_style({bg_color: "F9C9C5"})
    default_row_style = work_book.styles.add_style({})
    red_cell_style = work_book.styles.add_style({fg_color: "E80F00", bg_color: "BFF8CE"})

    red_background_cells = [0, 1, 3, 6, 7, 10, 11, 15]
    red_text_cells = [9]
    yellow_text_cells = [9]
    always_green_cells = [2, 8, 9, 12]

    work_book.add_worksheet(name: "Catalog Output") do |sheet|
      work_book.styles.fonts.first.name = 'Calibri'
      header_row = sheet.add_row headers, height: 100, b: true, sz: 10, a: true
      sheet.column_widths 15, 10, 10, 10, 10, 20, 10, 10, 10, 10, 10, 10, 10,
                          10, 10, 10, 10, 10, 10, 10, 10, 10 ,10, 10, 10, 10,
                          10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10
      header_row.cells.each_with_index do |header_cell, header_cell_index|
        if blue_header_indexes.include? header_cell_index
          header_cell.style = blue_header_style
        elsif yellow_header_indexes.include? header_cell_index
          header_cell.style = yellow_header_style
        else
          header_cell.style = white_header_style
        end
      end
      vendor_items.each_with_index do |item, index|
        row_index_for_formula = index + 2
        formula_string = "=I#{row_index_for_formula}-C#{row_index_for_formula}*D#{row_index_for_formula}-M#{row_index_for_formula}"
        item_profit = item.profit
        profit = item_profit.zero? ? 0 : formula_string
        next unless item.vendorasin
        description = item.item_description.present? ? item.item_description : item.vendorasin.notes
        row = sheet.add_row [item.asin, item.vendorasin.upc, item.cost.to_f,
                             item.packcount, item.vendorsku,
                             FiltersService.remove_special_characters(description),
                             FiltersService.remove_special_characters(item.title),
                             item.vendorasin.salespermonth,
                             item.vendorasin.buyboxprice, profit,
                             item.vendorasin.totaloffers, item.vendorasin.amazon_selling,
                             item.vendorasin.fbafee, item.vendorasin.try(:brand).try(:name),
                             item.vendorasin.salesrank,
                             item.vendorasin.referenceoffer,
                             item.vendorasin.referenceoffertype, item.vendorasin.fbaoffers,
                             item.vendorasin.storagefee,
                             item.vendorasin.variableclosingfee, item.vendorasin.commissionpct,
                             item.vendorasin.commissiionfee, item.vendorasin.inboundshipping,
                             item.vendorasin.fbaoffers, item.vendorasin.fbmoffers,
                             item.vendorasin.lowestfbaoffer, item.vendorasin.lowestfbmoffer,
                             item.vendorasin.isbuyboxfba, item.vendorasin.try(:product_type).try(:name),
                             item.vendorasin.try(:raked_category).try(:name),
                             item.vendorasin.weight, item.vendorasin.length, item.vendorasin.width,
                             item.vendorasin.height, item.vendorasin.packageweight,
                             item.vendorasin.packagelength, item.vendorasin.packagewidth,
                             item.vendorasin.packageheight, item.vendorasin.current_size_tier
                             ], sz: 10
        if item_profit.zero?
          row.style = default_row_style
        else
          row.style = item_profit < 0 ? red_row_style : green_row_style
        end
        row.cells.each_with_index do |cell, cell_index|
          cell.type = :string if red_background_cells.include?(cell_index)
          if always_green_cells.include?(cell_index) and item_profit.zero?
            cell.style = green_row_style
          else
            cell.style = red_cell_style if (item_profit < 0 and red_text_cells.include?(cell_index))
          end
        end
      end
    end
    File.write(output_file_url, xlsx_package.to_stream.read)
    s3_object = S3_BUCKET.put_object({ key: generate_file_name, body: open(output_file_url, 'rb'), acl: 'public-read'})
    update(output_file_name: output_file_name, output_file_url: s3_object.public_url)
    s3_object.public_url
  end

end
