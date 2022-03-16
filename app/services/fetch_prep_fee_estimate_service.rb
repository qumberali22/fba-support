class FetchPrepFeeEstimateService
  def initialize(user, list)
    @user = user
    @list = list
    @client = @user.set_client_for_products
  end

  def get_data
    response_array = []
    retries = 0
    begin
      response = @client.get_prep_instructions_for_asin('US', @list.reject(&:blank?)).parse
      prep_list = [response["ASINPrepInstructionsList"]].flatten
      invalid_list = [response["InvalidASINList"]].flatten

      prep_list.each do |prep_item|
        next if prep_item.blank?

        asins_information = [prep_item["ASINPrepInstructions"]].flatten
        asins_information.each do |asin_information|
          instructions = [asin_information["PrepInstructionList"]].flatten
          instruction_str ||= ""

          instructions.each do |instruction|
            instruction_str += "#{[instruction["PrepInstruction"]].flatten.join(",")}," if instruction.present?
          end

          response_array << { asin: asin_information['ASIN'], marketplace_id: 'ATVPDKIKX0DER', prep_instructions: instruction_str.chomp(',') }
        end
      end
    end
    Vendorasin.import(%i[asin marketplace_id prep_instructions], response_array, validate: true, on_duplicate_key_update: [:prep_instructions])
  rescue => e
    retries += 1
    if e.message.include?("throttling")
      puts e.message
      sleep(3)
      retry
    else
      @user.update(mws_key_valid: false) if e.message.include?("denied") || e.message.include?("Missing required parameter")
      update_user_and_client
      retry if retries <=3
    end
  end
  private

  def update_user_and_client
    res = User.set_client_and_user_for_products
    @client = res[:client]
    @user = res[:user]
  end

end
