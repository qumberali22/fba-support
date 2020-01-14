module CommonFunctions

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
