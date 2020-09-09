class GenerateTestShipmentPlanService
  include SellerSkusHelper

  def initialize(user, seller_sku, quantity, errored_skus = [])
    @user = user
    @seller_sku = seller_sku
    @quantity = quantity
    @errored_skus = errored_skus
  end

  def generate_shipment_plan
    return if @errored_skus.include?(@seller_sku.sku)
    inbound_shipment_plan_request_items = []
    prep_details = []

    if @user.nil? || @user.mws_key_valid == false
      return "Keys not valid!"
    end
    @seller_sku.reload

    # if @seller_sku.is_invalid? || @seller_sku.prepinstruction.nil?
    #   return
    # end

    # @seller_sku.prepinstruction. split(',').each do |prep|
    #   prep_detail = {
    #     prep_instruction: prep,
    #     prep_owner: "SELLER"
    #   }
    #   prep_details << prep_detail
    # end

    inbound_shipment_plan_request_item = {
      seller_sku: @seller_sku.sku,
      quantity: @quantity,
      # prep_details_list: prep_details
    }

    inbound_shipment_plan_request_items << inbound_shipment_plan_request_item

    if inbound_shipment_plan_request_items.count == 0
      return
    end

    opts = {
      ship_to_country_code: "US",
      label_prep_preference: "SELLER_LABEL"
    }

    client = MWS.fulfillment_inbound_shipment(
      marketplace: @user.mws_market_place_id,
      merchant_id: @user.seller_id,
      aws_access_key_id: ENV['AWS_ACCESS_KEY_ID'],
      auth_token: @user.mws_access_token,
      aws_secret_access_key: ENV['AWS_SECRET_ACCESS_KEY'])

    begin
      result = client.create_inbound_shipment_plan(@user.warehouse_address, inbound_shipment_plan_request_items,opts).parse
      @seller_sku.update(sku_status: "OK")
      unless result["InboundShipmentPlans"]["member"].nil?
        members = Array.wrap result["InboundShipmentPlans"]["member"]
        members.each do |shipment|
          destination_fulfillment_center_id = shipment["DestinationFulfillmentCenterId"]
          items = Array.wrap (shipment["Items"])
          items.each do |item|
            fnsku = item["member"]["FulfillmentNetworkSKU"]

            @seller_sku.fnsku = fnsku
            @seller_sku.inbound_destination = destination_fulfillment_center_id
            @seller_sku.sku_status = "OK"
            @seller_sku.save
          end
        end
      end
    rescue Exception => error
      puts error.message
      error_message = error.message
      message_words = error_message.split(" ")
      error_sku = ""
      message_words.each_with_index do |m, index|
        if m == "MSKU" && message_words[index + 2] == "with"
          error_sku = message_words[index + 1]
          @seller_sku = @user.seller_skus.find_by(sku: error_sku)
          break
        end
      end

      if @seller_sku.blank?
        sku = extract_string(error_message, "sku=", ",")
        @seller_sku = @user.seller_skus.find_by(sku: sku)
        @reason = extract_string(error_message, "reason=", "]")&.delete(")")
      end

      if @seller_sku.present?
        if error_message.downcase.include? "reason HAZMAT".downcase
          @seller_sku.update(sku_status: "HAZMAT")
        elsif error_message.downcase.include? "reason ITEM_INELIGIBLE".downcase
          @seller_sku.update(sku_status: "ITEM_INELIGIBLE")
        elsif error_message.downcase.include? "reason ITEM_STRANDED".downcase
          @seller_sku.update(sku_status: "ITEM_STRANDED")
        elsif @reason.present?
          @seller_sku.update(sku_status: @reason.first(200))
        else
          @seller_sku.update(sku_status: error_message.first(200))
        end
      end
    end
    @seller_sku
  end

  def extract_string(string, start_f, end_t)
    string[/#{start_f}(.*?)#{end_t}/m, 1]
  end
end
