module CommonFunctions

  # def promotion_values(shipment_item, promotion_list)
  #   return if promotion_list.blank?
  #   promotions = promotion_list['Promotion']
  #   promotions.each do |promotion|
  #     format_fields(shipment_item, promotion['PromotionAmount'], promotion['PromotionType'])
  #     shipment_item['PromotionId'] = promotion['PromotionId']
  #     break unless shipment_item[promotion['PromotionType'] + 'CurrencyAmount'] == '0.0'
  #   end
  # end

  # def fee_component_values(shipment_item, item_fee_list)
  #   fee_components = item_fee_list.delete('FeeComponent')
  #   fee_components = fee_components.is_a?(Array) ? fee_components : [fee_components]
  #   fee_components.each do |fee_component|
  #     format_fields(shipment_item, fee_component['FeeAmount'], fee_component['FeeType'])
  #   end
  # end

  # def charge_component_values(shipment_item, item_charge_list)
  #   charge_components = item_charge_list.delete('ChargeComponent')
  #   charge_components = charge_components.is_a?(Array) ? charge_components : [charge_components]
  #   charge_components.each do |charge_component|
  #     format_fields(shipment_item, charge_component['ChargeAmount'], charge_component['ChargeType'])
  #   end
  # end

  def format_fields(financial_data, data_hash, prefix_name)
    return if data_hash.blank?
    financial_data[prefix_name + 'CurrencyAmount'] = data_hash['CurrencyAmount']
  end

   def format_fields_with_amount(financial_data, data_hash, prefix_name)
    return if data_hash.blank?
    financial_data[prefix_name + 'Amount'] = data_hash['CurrencyAmount']
  end

  def check_next_token(response_data)
    @next_token = response_data['NextToken']
  end

end
