class InventoryLevelsStatsService < ApplicationService

  CALCULATE_COST_ON_PO_STATUS = <<-SQL.squish
    pending_po_indices.pending_status,
    SUM(pending_pos.order_quantity) AS total_units,
    SUM(pending_pos.order_quantity * pending_pos.cost) AS total_cost
  SQL

  INVENTORIES_LEVEL_QUANTITY_STATS = <<-SQL.squish
  SUM(seller_skus.inbound_quantity * seller_skus.pack_count) AS total_inbound_quantity,
  SUM(seller_skus.inbound_quantity * seller_skus.pack_count * seller_skus.cost) AS total_inbound_cost,
  SUM(seller_skus.final_fullfillable_quantity * seller_skus.pack_count) AS total_final_fullfillable_quantity,
  SUM(seller_skus.final_fullfillable_quantity * seller_skus.pack_count * seller_skus.cost) AS total_final_fullfillable_cost,
  SUM(seller_skus.unsellable_quantity * seller_skus.pack_count) AS total_unsellable_quantity,
  SUM(seller_skus.unsellable_quantity * seller_skus.pack_count * seller_skus.cost) AS total_unsellable_cost,
  SUM(seller_skus.reserved_quantity * seller_skus.pack_count) AS total_reserved_quantity,
  SUM(seller_skus.reserved_quantity * seller_skus.pack_count * seller_skus.cost) AS total_reserved_cost,
  SUM(seller_skus.reserved_fc_processing * seller_skus.pack_count) AS total_reserved_fc_processing_quantity,
  SUM(seller_skus.reserved_fc_processing * seller_skus.pack_count * seller_skus.cost) AS total_reserved_fc_processing_cost,
  SUM(seller_skus.reserved_fc_transfers * seller_skus.pack_count) AS total_reserved_fc_transfers_quantity,
  SUM(seller_skus.reserved_fc_transfers * seller_skus.pack_count * seller_skus.cost) AS total_reserved_fc_transfers_cost,
  SUM(seller_skus.reserved_customerorders * seller_skus.pack_count) AS total_reserved_customerorders_quantity,
  SUM(seller_skus.reserved_customerorders * seller_skus.pack_count * seller_skus.cost) AS total_reserved_customerorders_cost,
  SUM(seller_skus.researching_quantity * seller_skus.pack_count) AS total_researching_quantity,
  SUM(seller_skus.researching_quantity * seller_skus.pack_count * seller_skus.cost) AS total_researching_cost
  SQL

  ORDER_ITEM_LEVEL_QUANTITY_STATS = <<-SQL.squish
  SUM(mws_order_items.quantity * seller_skus.pack_count) AS total_quantity,
  SUM(mws_order_items.quantity * seller_skus.pack_count * seller_skus.cost) AS total_cost
  SQL

  def generate_stats(user)
    inventroy_level_stats_on_po_status_based = []
    inventroy_level_stats_on_location_based = []
    valid_skus = user.seller_skus.valid
    stats_by_pending_status = user.pending_po_indices.joins(:pending_pos).group(:pending_status).select(CALCULATE_COST_ON_PO_STATUS)
    in_reserve_waiting_stats = MwsOrderItem.where(seller_sku_id: valid_skus.ids).joins(:seller_sku, :mws_order).where(mws_orders: {order_status: "Pending"}).select(ORDER_ITEM_LEVEL_QUANTITY_STATS).first
    seller_skus_stats = valid_skus.select(INVENTORIES_LEVEL_QUANTITY_STATS).first

    stats_by_po_status(inventroy_level_stats_on_po_status_based, stats_by_pending_status)
    stats_by_location(inventroy_level_stats_on_location_based, seller_skus_stats, in_reserve_waiting_stats)
    [inventroy_level_stats_on_po_status_based, inventroy_level_stats_on_location_based]
  end

  private

  def stats_by_po_status(inventroy_level_stats_on_po_status_based, stats_by_pending_status)
    send_to_client_for_approval = stats_by_pending_status.find{|stat| stat.pending_status == "Sent"}
    order_submitted_to_vendor = stats_by_pending_status.find{|stat| stat.pending_status == "Confirmed"}
    pending_payment = stats_by_pending_status.find{|stat| stat.pending_status == "Payment"}
    order_paid = stats_by_pending_status.find{|stat| stat.pending_status == "Invoice"}
    inbound_to_amazon_fba = stats_by_pending_status.find{|stat| stat.pending_status == "Completed"}
    order_cancelled = stats_by_pending_status.find{|stat| stat.pending_status == "Cancelled"}


    inventroy_level_stats_on_po_status_based << { name: "Send to Client For Approval", total_units: 0, total_cost: 0}
    inventroy_level_stats_on_po_status_based << { name: "Order Submitted to Vendor", total_units: 0, total_cost: 0}
    inventroy_level_stats_on_po_status_based << { name: "Pending Payment", total_units: 0, total_cost: 0}
    inventroy_level_stats_on_po_status_based << { name: "Order Paid (Waiting on shipment/invoice)", total_units: 0, total_cost: 0}
    inventroy_level_stats_on_po_status_based << { name: "Order Pending Shipment with Vendor", total_units: 0, total_cost: 0}
    inventroy_level_stats_on_po_status_based << { name: "Order Shipped by Vendor (Invoice Retrieved)", total_units: 0, total_cost: 0}
    inventroy_level_stats_on_po_status_based << { name: "Order Pending at 3PL (Ready for Recon)", total_units: 0, total_cost: 0}
    inventroy_level_stats_on_po_status_based << { name: "Inbound to Amazon FBA", total_units: 0, total_cost: 0}
    inventroy_level_stats_on_po_status_based << { name: "Order Cancelled", total_units: 0, total_cost: 0}
  end

  def stats_by_location(inventroy_level_stats_on_location_based, seller_skus_stats, in_reserve_waiting_stats)
    inventroy_level_stats_on_location_based << { name: "Inbound Amazon", total_units: seller_skus_stats.total_inbound_quantity, total_cost: seller_skus_stats.total_inbound_cost.to_f.round(2) }
    inventroy_level_stats_on_location_based << { name: "Unfulfillable", total_units: seller_skus_stats.total_unsellable_quantity, total_cost: seller_skus_stats.total_unsellable_cost.to_f.round(2) }
    inventroy_level_stats_on_location_based << { name: "Inventory Available for Sale at Amazon", total_units: seller_skus_stats.total_final_fullfillable_quantity, total_cost: seller_skus_stats.total_final_fullfillable_cost.to_f.round(2) }
    inventroy_level_stats_on_location_based << { name: "Reserved", total_units: seller_skus_stats.total_reserved_quantity, total_cost: seller_skus_stats.total_reserved_cost.to_f.round(2) }
    inventroy_level_stats_on_location_based << { name: "FC Transfer", total_units: seller_skus_stats.total_reserved_fc_transfers_quantity, total_cost: seller_skus_stats.total_reserved_fc_transfers_cost.to_f.round(2) }
    inventroy_level_stats_on_location_based << { name: "FC Processing", total_units: seller_skus_stats.total_reserved_fc_processing_quantity, total_cost: seller_skus_stats.total_reserved_fc_processing_cost.to_f.round(2) }
    inventroy_level_stats_on_location_based << { name: "Customer Orders", total_units: seller_skus_stats.total_reserved_customerorders_quantity, total_cost: seller_skus_stats.total_reserved_customerorders_cost.to_f.round(2) }
    inventroy_level_stats_on_location_based << { name: "Researching", total_units: seller_skus_stats.total_researching_quantity, total_cost: seller_skus_stats.total_researching_cost.to_f.round(2) }
    inventroy_level_stats_on_location_based << { name: "In reserve - Waiting for Payout", total_units: in_reserve_waiting_stats.total_quantity, total_cost: in_reserve_waiting_stats.total_cost.to_f.round(2) }
  end

end