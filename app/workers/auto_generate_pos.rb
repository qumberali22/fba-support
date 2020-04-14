class AutoGeneratePos
  include Sidekiq::Worker
  include Sidekiq::Status::Worker

  sidekiq_options :retry => false, :backtrace => true, :queue => :critical

  def perform(vendor_id)
    vendor = Vendor.find_by(id: vendor_id)
    skus = vendor.pos.joins(vendoritem: :seller_sku).pluck("seller_skus.sku")
    seller_skus = vendor.user.seller_skus.valid.where.not(sku: skus).joins(:vendoritems).where(vendoritems: {vendor_id: vendor_id}).distinct
    seller_skus.each do |sku|
      next unless sku.re_order_quantity_for(30) > 0

      vendoritem = sku.vendoritems.where(vendor_id: vendor_id).last
      Po.create(vendoritem_id: vendoritem.id, bundle_quantity: vendoritem.packcount, case_quantity: vendoritem.case_quantity, automatic_generated: true, order_quantity: sku.re_order_quantity_for(30))
    end
  end
end
