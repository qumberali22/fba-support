class SyncDimensionsService
  def initialize(user, list)
    @user = user
    @list = list
    @client = @user.set_client
  end


  def dimensions_data
    retries = 0
    begin
      response = @client.get_matching_product_for_id(ENV['MARKETPLACE_ID'], "ASIN", @list)
      response = response.parse
      columns = [:id, :packageweight, :packageheight, :packagelength, :packagewidth, :storage_fee_from_jan_to_sep, :storage_fee_from_oct_to_dec, :size_tier, :last_refresh_date_for_dimensions]
      vendorasins_records = []
      response.each do |product|
        if product["status"] == "Success"
          asin = product["Products"]["Product"]["Identifiers"]["MarketplaceASIN"]["ASIN"] rescue ""
          vendorasin = Vendorasin.find_by(asin: asin)
          next if vendorasin.blank?

          dimensions = product["Products"]["Product"]["AttributeSets"]["ItemAttributes"]["PackageDimensions"] rescue {}
          package_weight = dimensions["Weight"]["__content__"] rescue 0
          package_height = dimensions["Height"]["__content__"] rescue 0
          package_length = dimensions["Length"]["__content__"] rescue 0
          package_width = dimensions["Width"]["__content__"] rescue 0
          storage_fee_from_jan_to_sep, storage_fee_from_oct_to_dec, size_tier = [0, 0, nil]

          unless package_weight.to_f.zero? and package_height.to_f.zero? and package_length.to_f.zero? and package_width.to_f.zero?
            cubit_feet = (package_height.to_f *  package_width.to_f * package_length.to_f) / 1728
            size_tier = product_size_tier(package_length.to_f, package_width.to_f, package_height.to_f, package_weight.to_f)


            storage_fee_from_jan_to_sep, storage_fee_from_oct_to_dec = get_storage_fee(cubit_feet, size_tier)
          end
          vendorasins_records << {
            id: vendorasin.id,
            packageweight: package_weight,
            packageheight: package_height,
            packagelength: package_length,
            packagewidth: package_width,
            storage_fee_from_jan_to_sep: storage_fee_from_jan_to_sep,
            storage_fee_from_oct_to_dec: storage_fee_from_oct_to_dec,
            last_refresh_date_for_dimensions: DateTime.now,
            size_tier: size_tier}
        end
      end
      Vendorasin.import(columns, vendorasins_records, on_duplicate_key_update: [:packageweight, :packageheight, :packagelength, :packagewidth, :storage_fee_from_jan_to_sep, :storage_fee_from_oct_to_dec, :size_tier, :last_refresh_date_for_dimensions] )
    rescue => e
      retries += 1
      if e.message.include?("throttled")
        puts e.message
        sleep(2)
        retry if retries <= 3
      elsif e.message.include?("many request")
        puts e.message
        sleep(4)
        retry if retries <= 2
      end
    end
  end


  private

  def product_size_tier(length, width, height, weight)
    product_size_tier = 'N/A'
    shortest_side, median_side, longest_side = [length, width, height].sort
    girth = ((shortest_side + median_side) * 2);
    length_plus_girth = longest_side + girth;
    if (weight <= 0.75 && longest_side <= 15 && median_side <= 12 && shortest_side <= 0.75)
      product_size_tier = 'Small Standard Size'
    elsif (weight <= 20 && longest_side <= 18 && median_side <= 14 && shortest_side <= 8)
      product_size_tier = 'Large Standard Size'
    elsif (weight <= 70 && longest_side <= 60 && median_side <= 30 && length_plus_girth <= 130)
      product_size_tier = 'Small Oversize'
    elsif (weight <= 150 && longest_side <= 108)
      if (length_plus_girth <= 130)
        product_size_tier = 'Medium Oversize'
      elsif (length_plus_girth <= 165)
        product_size_tier = 'Large Oversize'
      end
    elsif (weight > 150 && longest_side > 108 && length_plus_girth > 165)
      product_size_tier = 'Special Oversize'
    end
    product_size_tier
  end

  def get_storage_fee(cubit_feet, size_tier)
    storage_fee_from_jan_to_sep =  0;
    storage_fee_from_oct_to_dec = 0;

    if (size_tier.downcase.include?('oversize'))
      storage_fee_from_jan_to_sep = (cubit_feet * FiltersService.storage_fees[:oversize][:jan_sep]);
      storage_fee_from_oct_to_dec = (cubit_feet * FiltersService.storage_fees[:oversize][:oct_dec]);
    else
      storage_fee_from_jan_to_sep = (cubit_feet * FiltersService.storage_fees[:standard][:jan_sep]);
      storage_fee_from_oct_to_dec = (cubit_feet * FiltersService.storage_fees[:standard][:oct_dec]);
    end
    [storage_fee_from_jan_to_sep, storage_fee_from_oct_to_dec]
  end

end
