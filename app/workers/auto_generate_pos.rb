class AutoGeneratePos
  include Sidekiq::Worker
  include Sidekiq::Status::Worker

  sidekiq_options :retry => false, :backtrace => true, :queue => :critical

  def perform(vendor_id, skus)
    puts"#{vendor_id}--------------------------#{skus}"
    seller_skus = SellerSku.valid.where.not(sku: skus).joins(:vendoritems).where(vendoritems: {vendor_id: vendor_id}).distinct
    seller_skus.each do |ssku|
      return unless ssku.re_order_quantity_for > 0
      vendoritem = ssku.vendoritems.where(vendor_id: vendor_id).last
      Po.create(vendoritem_id: vendoritem.id, bundle_quantity: vendoritem.packcount, case_quantity: vendoritem.case_quantity, automatic_generated: true, order_quantity: ssku.re_order_quantity_for)
    end
  end
end
