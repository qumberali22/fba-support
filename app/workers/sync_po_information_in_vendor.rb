class SyncPoInformationInVendor
  include Sidekiq::Worker
  include Sidekiq::Status::Worker

  sidekiq_options retry: false, backtrace: true, queue: :default

  def perform(vendor_id = nil)
    columns = [:id, :name, :po_order_skus_info, :auto_po_order_skus_info, :po_order_qty_info, :auto_po_order_qty_info, :po_order_costs_info, :auto_po_order_costs_info, :po_order_profit_info, :auto_po_order_profit_info]
    vendors_records = []

    vendors = if vendor_id
                Vendor.joins(pos: [vendoritem: :vendorasin]).where(id: vendor_id).distinct
              else
                Vendor.joins(pos: [vendoritem: :vendorasin]).distinct
              end

    vendors.each do |vendor|
      vendors_records << {
        id: vendor.id,
        name: vendor.name,
        po_order_skus_info: vendor.po_order_skus,
        auto_po_order_skus_info: vendor.auto_po_order_skus,
        po_order_qty_info: vendor.po_order_qty,
        auto_po_order_qty_info: vendor.auto_po_order_qty,
        po_order_costs_info: vendor.po_order_costs,
        auto_po_order_costs_info: vendor.auto_po_order_costs,
        po_order_profit_info: vendor.po_order_profit,
        auto_po_order_profit_info: vendor.auto_po_order_profit
      }
    end

    vendors_records.each_slice(500) do |vendor_batch|
      Vendor.import(
        columns,
        vendor_batch,
        on_duplicate_key_update:[
          :po_order_skus_info,
          :auto_po_order_skus_info,
          :po_order_qty_info,
          :auto_po_order_qty_info,
          :po_order_costs_info,
          :auto_po_order_costs_info,
          :po_order_profit_info,
          :auto_po_order_profit_info
        ]
      )
    end
  end
end
