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
      merchant_id: @user.seller_id.to_s.upcase,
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

  def self.assign_generated_by_to_inbound_shipments(user = nil)
    users = user.present? ? User.where(id: user.id) : User.where(mws_key_valid: true)
    users.each do |user|
      assign_shipments_by_user(user)
    end
  end

  def self.assign_shipments_by_user(user)
    shipments = user.inbound_shipments.where(generated_by_id: nil)
    shipments.each do |shipment|
      begin
        reciever_ids = shipment.inbound_shipment_items.map{|item| item.outbound_shipments.map(&:receiver_id)}.flatten.reject(&:blank?).uniq
        next if reciever_ids.blank?

        affiliate_manager_ids = User.where(id: reciever_ids).map(&:warehouse_manager_id).reject(&:blank?).uniq
        puts reciever_ids, affiliate_manager_ids
        if !([reciever_ids, affiliate_manager_ids].flatten.include?(5))
          puts "Not Steve", [reciever_ids, affiliate_manager_ids].flatten
        else
          puts "Steve's warehouse"
        end
        puts "------------------------------------------------------"
        sleep(0.1)
        reciever = affiliate_manager_ids.blank? ? User.find_by(id: reciever_ids.last) : User.find_by(id: affiliate_manager_ids.last)
        shipment.update(generated_by_id: reciever.id)
      rescue => e
        puts e
      end
    end
  end

  def extract_string(string, start_f, end_t)
    string[/#{start_f}(.*?)#{end_t}/m, 1]
  end
end
