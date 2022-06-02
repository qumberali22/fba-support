class ProcessVendorAndPoService
  def initialize
  end
  def get_vendoritem_new(vendor_hash)
    vendor = Vendor.find_by(id: vendor_hash['vendorId'])
    return nil if vendor_hash['identityColumn'].blank? || vendor.nil? || !['asin', 'upc'].include?(vendor_hash['identityType']) || vendor_hash['bundleQuantity'].to_i.zero?
    vendor_asin = Vendorasin.where(vendor_hash['identityType'] => vendor_hash['identityColumn'].to_s.strip).first
    vendor_asin = Vendorasin.create(vendor_hash['identityType'] => vendor_hash['identityColumn'].to_s.strip, fetched: 0, marketplace_id: 'ATVPDKIKX0DER') unless vendor_asin
    user = vendor.user
    seller_sku = user.seller_skus.find_by(sku: vendor_hash['sellerSku'], vendorasin_id: vendor_asin.id)
    seller_sku = user.seller_skus.valid.find_by(vendorasin_id: vendor_asin.id) if seller_sku.nil?
    seller_sku.update(pack_count: vendor_hash['bundleQuantity'].to_i, small_light: vendor_hash['smallAndLight'], variety_pack: vendor_hash['varietyPack']) if seller_sku.present?
    vendoritem = vendor.vendoritems.find_or_create_by(vendorasin_id: vendor_asin.id)
    vendoritem.update(asin: vendor_asin.asin.to_s.strip, vendorsku: vendor_hash['vendorSku'].to_s.first(110), cost: normalize_currency(vendor_hash['unitCost']) || vendoritem.cost,
                      vendortitle: vendor_hash['productTitle'].to_s.strip || vendoritem.vendortitle.to_s.strip, packcount: vendor_hash['bundleQuantity'].to_i,
                      min_price: normalize_currency(vendor_hash['minPrice']) || vendoritem.min_price, max_price: normalize_currency(vendor_hash['maxPrice']) || vendoritem.max_price,
                      seller_sku_id: seller_sku.try(:id), pre_defined_sku: vendor_hash['sellerSku'].to_s.strip, upc: vendor_hash['vendorUpc'].to_s.strip
                      )
    vendoritem.id
  end
  def normalize_currency(amount)
    amount.to_s.gsub(/[$,]/,'').to_f
  end
end
