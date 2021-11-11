class BoxLabelsService < SpApiService

  def initialize(transport_content, page_type = "PackageLabel_Thermal")
    @transport_content = transport_content
    @shipment_id = @transport_content.inbound_shipment.shipment_id
    @user = InboundShipment.find_by(shipment_id: @shipment_id).user
    @page_type = page_type
  end

  def get_package_labels
    access_token = get_access_token(@user.refresh_token)
    credentials = get_assume_role
    request_parameters = get_query_parameters(query_params_hash)
    url = "#{ENV["SP_API_BASE_URL"]}/fba/inbound/v0/shipments/#{@shipment_id}/labels"
    response = signed_request(url, request_parameters, "GET", credentials, access_token)
    pdf_url = response["payload"].try(:[], "DownloadURL")
    if pdf_url.present?
      { success: true, pdf_url: pdf_url }
    else
      { success: false, error: response["errors"].map{|e| e["message"]}.join(", ") }
    end
  end

  def query_params_hash
    if @transport_content.small_package_and_partnered?
      {
        "PageType" => @page_type,
        "LabelType" => "BARCODE_2D"
      }
    elsif @transport_content.truck_and_partnered?
      {
        "PageType" => @page_type,
        "LabelType" => "BARCODE_2D",
        "PageSize" => @transport_content.box_count,
        "PageStartIndex" => 1
      }
    end
  end

end
