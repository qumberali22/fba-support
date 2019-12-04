class GenerateTestShipmentPlanService
  include SellerSkusHelper

  def initialize(user, seller_sku, quantity)
    @user = user
    @seller_sku = seller_sku
    @quantity = quantity
  end

  def generate_shipment_plan
    inbound_shipment_plan_request_items = []
    prep_details = []

    if @user.nil? || @user.mws_key_valid == false
      return "Keys not valid!"
    end

    if @seller_sku.needed_refresh_prep
      update_prepinstructions(@seller_sku.id)
    end

    @seller_sku.reload

    if @seller_sku.is_invalid? || @seller_sku.prepinstruction.nil?
      return
    end

    @seller_sku.prepinstruction. split(',').each do |prep|
      prep_detail = {
        prep_instruction: prep,
        prep_owner: "SELLER"
      }
      prep_details << prep_detail
    end

    inbound_shipment_plan_request_item = {
      seller_sku: @seller_sku.sku,
      quantity: @quantity,
      prep_details_list: prep_details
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
      @seller_sku.update(status)
    rescue Exception => error
      puts error.message
      error_message = error.message
      message_words = error_message.split(" ")
      error_sku = ""
      message_words.each_with_index do |m, index|
        if m == "MSKU" && message_words[index + 2] == "with"
          error_sku = message_words[index + 1]
          error_sku = @user.seller_skus.find_by(sku: error_sku)
          break
        end
      end
      if error_sku.present?
        if error_message.downcase.include? "reason HAZMAT".downcase
          error_sku.sku_status = "HAZMAT"
          error_sku.save
        elsif error_message.downcase.include? "reason ITEM_INELIGIBLE".downcase
          error_sku.sku_status = "ITEM_INELIGIBLE"
          error_sku.save
        elsif error_message.downcase.include? "reason ITEM_STRANDED".downcase
          error_sku.sku_status = "ITEM_STRANDED"
          error_sku.save
        else
          error_sku.sku_status = error_message
          error_sku.save
        end
      end
      return {message: error_message, status: false}
    end
  end
end
