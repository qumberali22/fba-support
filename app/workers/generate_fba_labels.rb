require 'rubygems'
require 'zip'

class GenerateFbaLabels
  include Sidekiq::Worker
  include Sidekiq::Status::Worker

  sidekiq_options retry: false, backtrace: true, queue: :critical

  def perform(pending_poi_id, po_folder_path, user_id, to_emails, cc_emails)
    @loos_pack = are_cases_required == "true" ? true : false
    pending_poi = PendingPoIndex.find(pending_poi_id)
    @loos_pack = pending_poi.are_cases_required || false
    po_name = pending_poi.po_code || pending_poi.po_name
    begin
      user = User.find(user_id)
      pending_poi.inbound_shipments.each do |inbound_shipment|
        if @loos_pack
          product_mix_2d_label(inbound_shipment, po_folder_path, user)
        else
          inbound_shipment.inbound_shipment_items.each do |inbound_shipment_item|
            fnsku = inbound_shipment_item.pending_po.vendoritem&.seller_sku&.fnsku
            next if (fnsku.blank?) || (inbound_shipment_item.pending_po.case_quantity.to_i <= 1)
            product_2d_label(inbound_shipment_item, po_folder_path, fnsku, user)
          end
        end
      end
      errors = []
      pending_poi.inbound_shipments.each do |inbound_shipment|
        if Rails.env.production?
          dir = Rails.root.join('public', 'pdfs', po_name, inbound_shipment.shipment_id)
          FileUtils.mkdir_p(dir)
          transport_plan = inbound_shipment.latest_transport_plan
          if transport_plan && transport_plan.shipment_type == "SP"
            errors << "Please visit Transport Plan page for ShipmentId: #{inbound_shipment.shipment_id} to print Shipping Labels!"
            next
          end
          print_fba_labels(inbound_shipment, dir)
        end
      end
      pending_poi.update(labels_error_message: errors.join(" \n").to_s)

      pending_poi.pending_pos.each do |pending_po|
        fnsku = pending_po.vendoritem&.seller_sku&.fnsku
        next if fnsku.blank?
        print_product_label(pending_po, po_folder_path, fnsku, user)
      end

      zip_filepath = generate_zip_file(po_name, po_folder_path)
      UserMailer.shipment_labels_notification(user, zip_filepath, to_emails, cc_emails).deliver_now
      FileUtils.remove_dir(po_folder_path)
      pending_poi.update(labels_status: "Completed")
    rescue => e
      pending_poi.update(labels_status: "Error", labels_error_message: pending_poi.labels_error_message.to_s + " \n" + e.message[0..240] + " \n")
    end
  end

  def product_mix_2d_label(inbound_shipment, po_folder_path, user)
    pdf = WickedPdf.new.pdf_from_string(
      ActionController::Base.new.render_to_string(:template => 'outbound_shipments/mix_2d_label.html.erb', :layout => 'layouts/pdf_email.html.erb', locals: {boxes: inbound_shipment.s_boxes, shipment_id: inbound_shipment.shipment_id, shipment_name: inbound_shipment.shipment_name, total_units: 1}),
      :page_height => 60,
      :page_width => 60,
      :margin => {
        top: 1,
          bottom:0,
          left:0,
          right:0
        },
    )

    dir = Rails.root.join(po_folder_path, "mix_2d_labels")
    FileUtils.mkdir_p(dir)
    File.open("#{dir}/#{inbound_shipment.shipment_id}_mix_2d_labels.pdf", 'wb') {|f| f.write pdf }
  end

  def product_2d_label(inbound_shipment_item, po_folder_path, fnsku, user)
    shipment_str = ""
    label_data = ""
    pending_po = inbound_shipment_item.pending_po
    inbound_shipment = inbound_shipment_item.inbound_shipment
    in_a_box = (pending_po.case_quantity.presence || 1) / (pending_po.bundle_quantity.presence || 1)
    box_count = (inbound_shipment_item.quantity_shipped/in_a_box).to_i
    return if box_count <= 0
    title = pending_po.vendoritem.seller_sku.item_name || pending_po.vendoritem.vendorasin.name || pending_po.vendoritem.vendortitle
    shipment_str = "AMZN,PO:#{inbound_shipment.shipment_id},"
    label_data += shipment_str
    label_data += "FNSKU:#{fnsku},QTY:#{in_a_box},"

    pdf = WickedPdf.new.pdf_from_string(
      ActionController::Base.new.render_to_string(:template => 'outbound_shipments/2d_label_for_bulk.html.erb', :layout => 'layouts/pdf_email.html.erb', locals: {shipment_id: inbound_shipment.shipment_id, shipment_name: inbound_shipment.shipment_name, user: user, label_data: label_data, fnsku: fnsku, box_count: box_count, title: title, in_a_box: in_a_box}),
      :page_height => 60,
      :page_width => 60,
      :margin => {
        top: 1,
          bottom:0,
          left:0,
          right:0
        },
    )

    dir = Rails.root.join(po_folder_path, inbound_shipment.shipment_id, "2d_labels")
    FileUtils.mkdir_p(dir)
    File.open("#{dir}/#{fnsku}.pdf", 'wb') {|f| f.write pdf }
  end

  def print_product_label(pending_po, po_folder_path, fnsku, user)
    pdf = WickedPdf.new.pdf_from_string(
      ActionController::Base.new.render_to_string(:template => 'outbound_shipments/fnsku_label.html.erb', :layout => 'layouts/pdf_email.html.erb', locals: {pending_po: pending_po, user: user}),
      :page_height => 60,
      :page_width => 60,
      :margin => {
        top: 1,
          bottom:0,
          left:0,
          right:0
        },
    )

    dir = Rails.root.join(po_folder_path, "products_label")
    FileUtils.mkdir_p(dir)
    File.open("#{dir}/#{fnsku}.pdf", 'wb') {|f| f.write pdf }
  end

  def generate_zip_file(po_name, po_folder_path)
    labels_archive = "#{Date.today.to_s}-#{po_name}.zip"
    `cd "#{po_folder_path}"; zip -r "#{labels_archive}" .`
    "#{po_folder_path}/#{labels_archive}"
  end

  def print_fba_labels(shipment, dir)
    transport_content = shipment.latest_transport_plan
    return if transport_content.nil?

    total_box_count = 0
    if @loos_pack
      total_box_count = shipment.s_boxes
    else
      shipment.inbound_shipment_items.each do |inbound_shipment_item|
        pending_po = inbound_shipment_item.pending_po
        in_a_box = (pending_po.case_quantity.presence || 1) / (pending_po.bundle_quantity.presence || 1)
        box_count = (inbound_shipment_item.quantity_shipped/in_a_box).to_i
        total_box_count += box_count
      end
    end
    transport_content.update(box_count: total_box_count)
    transport_content.reload

    transport_content.generate_transport_content_on_amazon()
    response = transport_content.generate_label_request()
    if response[:success]
      decoded_string = Base64.decode64(response[:base64_pdf])
      zip_file = File.open("Output.zip", "wb") do |f|
        f.write(decoded_string)
      end

      Zip::File.open("Output.zip") do |zipfile|
        zipfile.each do |file|
          File.open("#{dir}/bulk_fba_labels.pdf", 'wb') do |f|
            f << file.get_input_stream.read
          end

        end
      end
    end

  end

end
