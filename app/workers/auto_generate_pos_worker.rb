class AutoGeneratePosWorker
  include Sidekiq::Worker
  include Sidekiq::Status::Worker

  sidekiq_options retry: false, backtrace: true, queue: :critical

  def perform(vendor_id)
    vendor = Vendor.find_by(id: vendor_id)
    return if vendor.name.include?("Removal")

    skus = vendor.pos.joins(vendoritem: :seller_sku).pluck("seller_skus.sku")
    seller_skus = vendor.user.seller_skus.valid.where(restock_status: true).where.not(sku: skus).joins(:vendoritems).where(vendoritems: {vendor_id: vendor.id}).distinct
    seller_skus.each do |sku|
      next unless sku.re_order_quantity_for_po(30) > 0

      vendoritem = sku.vendoritems.find_by(vendor_id: vendor.id, vendorasin_id: sku.vendorasin_id)
      next if (vendoritem.nil? || vendoritem.po.present?)

      po = Po.find_or_create_by(vendoritem_id: vendoritem.id)
      po.update(bundle_quantity: vendoritem.packcount, case_quantity: vendoritem.case_quantity, automatic_generated: true, order_quantity: sku.re_order_quantity_for_po(30))
    end
    SyncPoInformationInVendor.new.perform(vendor.id)
  end
end
