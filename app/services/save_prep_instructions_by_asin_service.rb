class SavePrepInstructionsByAsinService
  def initialize(seller_sku_ids, user)
    @skus = SellerSku.where(id: seller_sku_ids)
    @asins = @skus.map{|sku| sku.vendorasin.asin rescue next }
    @user = user
  end

  def get_instructions
    begin
      return unless @user.mws_key_valid
      client = MWS.fulfillment_inbound_shipment(marketplace: @user.mws_market_place_id,
                                                merchant_id: @user.seller_id,
                                                aws_access_key_id: ENV['AWS_ACCESS_KEY_ID'],
                                                auth_token: @user.mws_access_token,
                                                aws_secret_access_key: ENV['AWS_SECRET_ACCESS_KEY'])
      result = client.get_prep_instructions_for_asin('US', @asins.reject(&:blank?)).parse
      prep_list = [result["ASINPrepInstructionsList"]].flatten
      invalid_list = [result["InvalidASINList"]].flatten
      prep_list.each do |prep_item|
        next if prep_item.blank?

        asins_information = [prep_item["ASINPrepInstructions"]].flatten
        asins_information.each do |asin_information|
          vendor_asin = Vendorasin.find_by(asin: asin_information["ASIN"])
          instructions = [asin_information["PrepInstructionList"]].flatten
          instruction_str ||= ""

          instructions.each do |instruction|
            instruction_str += "#{[instruction["PrepInstruction"]].flatten.join(",")}," if instruction.present?
          end

          @skus.where(vendorasin_id: vendor_asin.id).update_all(prepinstruction: instruction_str.chomp(","))
        end
      end
      invalid_list.each do |invalid_item|
        next if invalid_item.blank?
        vendor_asin = Vendorasin.find_by(asin: invalid_item["InvalidASIN"]["ASIN"])
        @skus.where(vendorasin_id: vendor_asin.id).update_all(is_invalid: true)
      end
    end
  rescue => e
    {
      error: e,
      status: 400
    }
  end
end
