class InvoiceGenerationService
  def initialize(shipment)
    @shipment = shipment
  end

  def generate_shipment_invoice
    shipment_invoice = @shipment.build_shipment_invoice
    shipment_invoice.update(
      name: @shipment.generate_invoice_name,
      shipment_name: @shipment.name,
      shipment_id: @shipment.shipment_id,
      fulfillment_center_id: @shipment.destination_fulfillment_center_id,
      ship_to: "SHIP TO ADDRESS HERE",
      bill_to: @shipment.user.full_name,
      new_boxes: @shipment.new_box_count,
      pallete_labels: @shipment.total_pallete_count * 4,
      pallets: @shipment.total_pallete_count,
      box_labels: @shipment.total_box_count,
      mix_2d_labels: @shipment.mix_label_count.to_i,
      sold_as_set_count: @shipment.sold_as_set_count.to_i,
      inbound_shipment_id: @shipment.id
    )
    @shipment.inbound_shipment_items.each do |item|
      item_hash = item.as_json
      next if item_hash[:title].blank? && item_hash[:vendor_sku].blank? && item.pending_po.try(:status) != "Confirmed"
      invoice_item = shipment_invoice.shipment_invoice_items.find_or_create_by(
                       vendor_sku: item_hash[:vendor_sku]
                     )
      invoice_item.update(
        title: (item_hash[:title].first(200)),
        vendor_sku: item_hash[:vendor_sku],
        upc: item_hash[:upc],
        quantity: item_hash[:quantity_for_invoice].to_i,
        quantity_in_case: item_hash[:quantity_in_case],
        pack_quantity: item_hash[:quantity],
        single: item_hash[:quantity].to_i * item_hash[:quantity_in_case].to_i,
        cost: item_hash[:cost_price].to_f,
        total_price: item_hash[:total_price],
        include_cost: item_hash["include_cost"],
        inbound_shipment_item_id: item.id
      )
    end
  end

end
