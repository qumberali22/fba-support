class AutoGeneratePos
  include Sidekiq::Worker
  include Sidekiq::Status::Worker

  sidekiq_options :retry => false, :backtrace => true, :queue => :critical

  def perform(vendor_id)
    puts"#{vendor_id}--------------------------#{skus}"
    vendor = Vendor.find_by(id: vendor_id)
    skus = vendor.pos.map{|po| po&.vendoritem&.seller_sku&.sku}.reject(&:blank?)
    seller_skus = vendor.user.seller_skus.valid.where.not(sku: skus).joins(:vendoritems).where(vendoritems: {vendor_id: vendor_id}).distinct
    seller_skus.each do |ssku|
      next unless ssku.re_order_quantity_for(30) > 0
      
      vendoritem = ssku.vendoritems.where(vendor_id: vendor_id).last
      Po.create(vendoritem_id: vendoritem.id, bundle_quantity: vendoritem.packcount, case_quantity: vendoritem.case_quantity, automatic_generated: true, order_quantity: ssku.re_order_quantity_for(30))
    end
  end
end
