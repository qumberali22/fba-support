require 'rubygems'
require 'zip'

class GenerateFbaLabels
  include Sidekiq::Worker
  include Sidekiq::Status::Worker

  sidekiq_options retry: false, backtrace: true, queue: :critical

  def perform(pending_poi_id, po_folder_path, fba_labels_raw_data, user_id, to_emails, cc_emails)
    pending_poi = PendingPoIndex.find(pending_poi_id)
    po_name = pending_poi.po_code || pending_poi.po_name
    begin
      user = User.find(user_id)
      fba_labels_raw_data.each do |shipment_fba_label|
        if Rails.env.production?
          shipment = InboundShipment.find_by_shipment_id(shipment_fba_label["shipment_id"])
          print_fba_labels(shipment, shipment_fba_label["dir"])
        end
      end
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
      pending_poi.update(labels_status: "Error", labels_error_message: e.message)
    end
  end

  def print_product_label(pending_po, po_folder_path, fnsku, user)
    pdf = WickedPdf.new.pdf_from_string(
      ActionController::Base.new.render_to_string(:template => 'outbound_shipments/fnsku_label.html.erb', :layout => 'layouts/pdf_email.html.erb', locals: {pending_po: pending_po, user: user}),
      :page_height => 15,
      :page_width => 15,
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
