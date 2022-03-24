module VendoritemsHelper

  def get_vendoritem(id_value, id_type, cost, vendor_sku, vendor_title, vendor_id, packcount, seller_sku, min_price, max_price)
    vendor = Vendor.find(vendor_id)
    type = id_type.downcase
    return nil if id_value.blank? || vendor.nil?
    if type == 'asin' || type == 'upc'
      asin = Vendorasin.where(type => id_value).first
      user = vendor.user
      seller_sku = user.seller_skus.find_by(sku: seller_sku)
      if asin.nil?
        asin = Vendorasin.find_or_create_by(type: id_value, marketplace_id: 'ATVPDKIKX0DER')
        asin.update(fetched: 0)
      end
      begin
        vendoritem = vendor.vendoritems.find_by(vendorasin_id: asin.id)
        if vendoritem.nil?
          vendoritem = vendor.vendoritems.create(vendorasin_id: asin.id, marketplace_id: 'ATVPDKIKX0DER')
        end
        vendoritem.asin = asin.asin
        vendoritem.vendorsku = vendor_sku
        vendoritem.cost = cost unless cost.nil?
        vendoritem.packcount = packcount unless packcount.nil?
        vendoritem.vendortitle = vendor_title unless vendor_title.nil?
        vendoritem.min_price = min_price unless min_price.nil?
        vendoritem.max_price = max_price unless max_price.nil?
        vendoritem.seller_sku_id = seller_sku.try(:id) unless seller_sku.nil?
        vendoritem.save
        vendoritem.id
      rescue => e
        nil
      end
    else
      nil
    end
  end

  def set_defined_sku (ids, sku_data)
    vendoritems = Vendoritem.where(id: ids).left_outer_joins(:seller_sku).where("seller_skus.id is null")
    if vendoritems.count == 0
      return
    end
    user = vendoritems.first.vendor.user
    sku_titles = []
    vendoritems.each do |vendoritem|
      if vendoritem.vendorasin.nil?
        next
      end
      sku = user.seller_skus.where(:vendorasin_id => vendoritem.vendorasin.id).first
      unless sku.nil?
        vendoritem.seller_sku_id = sku.id
        vendoritem.save
        next
      end

      if sku_data[vendoritem.id].blank?
        next
      end
      sku_title = sku_data[vendoritem.id]
      vendoritem.pre_defined_sku = sku_title
      vendoritem.save
    end
  end
end
