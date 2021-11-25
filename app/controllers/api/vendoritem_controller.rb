require 'net/http'
require 'time'
require 'uri'
require 'openssl'
require 'base64'
require 'nokogiri'
require 'peddler'

class Api::VendoritemController < ActionController::Base
  include SellerSkusHelper
	include VendoritemsHelper
  before_action :authenticate_user!

  # Your Access Key ID, as taken from the Your Account page
    ACCESS_KEY_ID = ENV['ACCESS_KEY_ID']

    # Your Secret Key corresponding to the above ID, as taken from the Your Account page
    SECRET_KEY = ENV['SECRET_KEY']

    # The region you are interested in
    ENDPOINT = ENV['ENDPOINT']

    REQUEST_URI = "/onca/xml"

    AWS_ACCESS_KEY_ID = ENV['AWS_ACCESS_KEY_ID']

    AWS_SECRET_ACCESS_KEY = ENV['AWS_SECRET_ACCESS_KEY']

    MWSAuthToken = ENV['MWS_AUTH_TOKEN']

    MERCHANT_ID = ENV['MERCHANT_ID']

    MARKETPLACE_ID = ENV['MARKETPLACE_ID']

  def getitemlist
    vendoritem_columns = ['id','cost','upc','created_at','vendorsku','packcount','vendortitle']
    express_columns = ['profit','margin','salespermonth','salesrank'];
    sku_columns = ['sku']
    notsearch_columns = ['packcost']

    start = params[:iDisplayStart].to_i
    limit = params[:iDisplayLength].to_i
    vendor_id = params[:vendor]
    # inventories = Vendoritem.include(where('vendor_id = ?',vendor_id)
    # inventories = Vendoritem.joins(:vendorasin).left_outer_joins(:seller_sku).where('vendor_id = ?',vendor_id)
    inventories = Vendor.find(vendor_id).vendoritems.joins(:vendorasin)
    # inventories = Vendoritem.all
    total = inventories.count



    sort_columnIndex = params[:iSortCol_0].to_i;
    sort_columnName = params["mDataProp_#{sort_columnIndex}"]

    sort_order = params[:sSortDir_0]



    iColumns = params[:iColumns].to_i

    i=0
    true_search = ""
    search = params["sSearch"]
    unless params["sSearch"].nil? || params["sSearch"] == ''
      # inventories = inventories.joins(:vendorasin).where(:vendorasins => {:upc like "%#{search}%"}).or(inventories.where(:vendorasins => {:asin like "%#{search}%"}))
      inventories = inventories.where("vendorasins.asin like :l_search or vendoritems.vendortitle like :l_search or vendoritems.upc like :l_search or vendorasins.name like :l_search", {:l_search =>"%#{search}%"})
    end
    while i < iColumns do
      search = params["sSearch_#{i}"]
      unless search.nil? || search == ''
        true_search = search
        search_column = params["mDataProp_#{i}"]
        unless notsearch_columns.include? search_column
          if vendoritem_columns.include? search_column
            # inventories = inventories.where("cast(vendoritems.#{search_column} AS text) LIKE :l_name",{:l_name => "%#{search}%"}) unless search.blank?
            inventories = inventories.where("vendoritems.#{search_column} LIKE :l_name",{:l_name => "%#{search}%"}) unless search.blank?
          elsif express_columns.include? search_column
            search.split("##").each do |x|
              search_value = x.split("$$");
              exp = search_value[0].to_s
              val = search_value[1].to_f
              if exp == 'eq'
                exp = '='
              elsif exp == 'lg'
                exp = '>'
              elsif exp == 'el'
                exp = '>='
              elsif exp == 'ls'
                exp = '<'
              elsif exp == 'es'
                exp = '<='
              else
                exp = '='
              end
              inventories = inventories.number_compare(exp,val, search_column)
            end
          elsif sku_columns.include? search_column
            inventories = inventories.joins(:seller_sku).where("seller_skus.#{search_column} LIKE :l_name",{:l_name => "%#{search}%"}) unless search.blank?
          elsif search_column == "bbs"
            inventories = inventories.bbs_search(search)
          else
            inventories = inventories.where("vendorasins.#{search_column} LIKE :l_name",{:l_name => "%#{search}%"}) unless search.blank?
          end
        end

      end
      i = i + 1
    end
    if sort_columnName == 'margin'
      inventories = inventories.order("(vendorasins.buyboxprice-vendoritems.cost-vendorasins.fbafee) / vendoritems.cost #{sort_order}")
    elsif sort_columnName == 'profit'
      inventories = inventories.order("vendorasins.buyboxprice-vendoritems.cost-vendorasins.fbafee #{sort_order}")
    elsif sort_columnName == 'packcost'
      inventories = inventories.order("vendoritems.cost*vendoritems.packcount #{sort_order}")
    else
      if vendoritem_columns.include? sort_columnName
        inventories = inventories.order("vendoritems.#{sort_columnName} #{sort_order}")
      elsif sku_columns.include? sort_columnName
        inventories = inventories.order("seller_skus.#{sort_columnName} #{sort_order}")
      else
        inventories = inventories.order("vendorasins.#{sort_columnName} #{sort_order}")
      end
    end

    filtered = inventories.count
    inventories = inventories.includes(:vendorasin, {vendor: :user}, :seller_sku).limit(limit).offset(start)
    render json: {'aaData'=>inventories,"iTotalRecords": total,"iTotalDisplayRecords": filtered}
  end

  def refreshitems
    vendorasin_ids = params[:ids]
    base_worker = BaseWorker.new
    begin
      base_worker.refresh_bbp_by_asin(vendorasin_ids)
      base_worker.refresh_fee_by_asin(vendorasin_ids)
      base_worker.refresh_asin_product_adv(vendorasin_ids)
      base_worker.refresh_estimated_sales(vendorasin_ids)
    rescue Exception => error
      message = if error.to_s.downcase.include?("valid marketplace")
                  "Please click on settings and authorize your marketplace to begin."
                elsif error.to_s.downcase.include?("throttled")
                  "Too many requests for this account, please try in 3-4 minutes!"
                else
                  error.to_s
                end
      render json: {'result'=>false, 'msg'=>message}
      return
    end

    render json: {'result'=>true}
  end

  def send_to_po
    send_vendoritem_to_po(params[:sku_data])

  end

  private

    def send_vendoritem_to_po(sku_data)
      unavailable_skus, skus_wihout_po, already_created_po = [], [], []

      sku_data.keys.each do |key|
        seller_sku = SellerSku.find_by(sku: sku_data[key][1])
        if seller_sku.vendoritems.present?
          re_order_quantity = seller_sku.re_order_quantity_for(30)
          vendor_item = seller_sku.vendoritems.last
          po = Po.find_by(vendoritem_id: vendor_item.id)
          if po.present?
            skus_wihout_po << seller_sku.sku
          else
            po = Po.create(vendoritem_id: vendor_item.id, order_quantity: re_order_quantity)
          end
        else
          unavailable_skus << seller_sku.sku
        end
      end

      if unavailable_skus.present? or skus_wihout_po.present?
        message ||= unavailable_skus.present? ? "Following SKUS does not have a valid Vendor Item: #{unavailable_skus} " : ""
        message += skus_wihout_po.present? ? "Following SKUS are already added to PO: #{skus_wihout_po} " : ""
      else
        message = "Selected items have been added to PO!"
      end

      redirect_to seller_skus_path, flash: {notice: message}

    end
end
