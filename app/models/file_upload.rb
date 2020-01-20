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

    headers = ["ASIN", "AMAZON UPC", "COST", "Pack Cost", "Packs" ,"Amz Pack Cost", "AMZ Multi Pack Qty", "ITEM NUMBER", "Product Description", "Item Name", "Est Sales/Month", "BuyBox Price", "Net Profit $USD", "ROI", "# Total Offers", "Amazon Selling", "FBA Fee", "Brand", "Sales Rank",
               "Reference Offer", "Reference Offer Type",
               "Amazon Offers", "Storage Fee", "Variable Closing Fee",
               "Comm. Pct", "Comm. Fee", "Inbound Shipping",
               "FBA Sellers", "# FBM Offers",
               "Lowest FBA Offer", "Lowest MFN Offer", "IsBuybox FBA", "Product Type",
               "Ranked Category", "Weigth", "Length", "Width", "Height", "Package Weight",
               "Package Length", "Package Width", "Package Height", "SIZE TIER", "Brand", "Sales Rank"]
    blue_header_indexes = [0, 1, 2, 3, 5, 6, 7, 8, 9, 13, 14]
    yellow_header_indexes = [4, 10, 11, 12, 16]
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
    green_cell_with_currency = work_book.styles.add_style({bg_color: "BFF8CE", format_code: "$#,##0;[Red]$-#,##0"})
    red_row_style = work_book.styles.add_style({bg_color: "F9C9C5"})
    red_cell_with_currency = work_book.styles.add_style({bg_color: "F9C9C5", format_code: "$#,##0;[Red]$-#,##0"})
    default_row_style = work_book.styles.add_style({})
    red_cell_style = work_book.styles.add_style({fg_color: "E80F00", bg_color: "BFF8CE"})

    fba_seller_index = 23
    currency_cells = [22, 10]

    red_background_cells = [0, 1, 3, 6, 7, 10, 11, 15]
    red_text_cells = [11, fba_seller_index]
    yellow_text_cells = [11]
    always_green_cells = [2, 10, 11, 14]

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
        formula_string = "=L#{row_index_for_formula}-C#{row_index_for_formula}*E#{row_index_for_formula}-Q#{row_index_for_formula}-W#{row_index_for_formula}-Z#{row_index_for_formula}"
        pack_cost_formula = "=C#{row_index_for_formula}*E#{row_index_for_formula}"
        item_profit = item.profit
        profit = item_profit.zero? ? 0 : formula_string
        next unless item.vendorasin
        description = item.item_description.present? ? item.item_description : item.vendorasin.notes
        row = sheet.add_row [item.asin, item.vendorasin.upc, item.cost.to_f, pack_cost_formula,
                             item.packcount, item.amazon_pack_cost,
                             item.vendorasin.packagequantity.to_i,
                             item.vendorsku,
                             FiltersService.remove_special_characters(description),
                             FiltersService.remove_special_characters(item.title),
                             item.vendorasin.salespermonth,
                             item.vendorasin.buyboxprice, profit, item.return_on_investment,
                             item.vendorasin.totaloffers, item.vendorasin.amazon_selling.to_s,
                             item.vendorasin.fbafee, item.vendorasin.referenceoffer,
                             item.vendorasin.fbaoffers, item.vendorasin.storagefee,
                             item.vendorasin.variableclosingfee, item.vendorasin.commissionpct,
                             item.vendorasin.commissiionfee, item.vendorasin.inbound_shipping,
                             item.vendorasin.fbaoffers, item.vendorasin.fbmoffers,
                             item.vendorasin.lowestfbaoffer, item.vendorasin.lowestfbmoffer,
                             item.vendorasin.buy_box_seller, item.vendorasin.try(:product_type).try(:name),
                             item.vendorasin.try(:raked_category).try(:name),
                             item.vendorasin.weight, item.vendorasin.length, item.vendorasin.width,
                             item.vendorasin.height, item.vendorasin.packageweight,
                             item.vendorasin.packagelength, item.vendorasin.packagewidth,
                             item.vendorasin.packageheight, item.vendorasin.current_size_tier,
                             item.vendorasin.try(:brand).try(:name),
                             item.vendorasin.salesrank,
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
            if cell_index == fba_seller_index
              cell.style = red_cell_style
            elsif currency_cells.include?(cell_index)
              cell.style = item_profit < 0 ? red_cell_with_currency : green_cell_with_currency
            else
              cell.style = red_cell_style if (item_profit < 0 and red_text_cells.include?(cell_index))
            end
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
