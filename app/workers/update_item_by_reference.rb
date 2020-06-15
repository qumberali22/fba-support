class UpdateItemByReference
  include ::SellerSkusHelper

  include Sidekiq::Worker
  include Sidekiq::Status::Worker
  sidekiq_options retry: 3
  def perform(vendorasin_id, vendoritem_id)
    begin
      vendoritem = Vendoritem.find_by(id: vendoritem_id)
      seller_sku_id = vendoritem.seller_sku_id
      vendoritem.update(seller_sku_id: nil)
      fill_vendorasin([vendorasin_id])
      create_skus_from_vendor([vendoritem_id])
    rescue Exception => e
      puts e.message
    end
  end

  def fill_vendorasin(vendorasin_ids)
    refresh_bbp_by_asin(vendorasin_ids)
    refresh_fee_by_asin(vendorasin_ids)
  end

  def refresh_bbp_by_asin(ids)
    count = ids.length
    if count == 0
      return
    end

    client = MWS.products(marketplace: ENV['MARKETPLACE_ID'],
      merchant_id: ENV['MERCHANT_ID'],
      aws_access_key_id: ENV['AWS_ACCESS_KEY_ID'],
      auth_token: ENV['MWSAuthToken'],
      aws_secret_access_key: ENV['AWS_SECRET_ACCESS_KEY'])
    start = 0
    missing_asin_list = []
    while start < count
      asin_list = []
      competive_prices = []
      asins = Vendorasin.where(id: ids).distinct(:asin).offset(start).limit(20)
      asins.each do |asin|
        asin_list << asin.asin
      end
      result = client.get_competitive_pricing_for_asin(ENV['MARKETPLACE_ID'], asin_list).parse
      if result.kind_of?(Array)
        competive_prices = result
      else
        competive_prices << result
      end
      competive_prices.each do |competive_price|
        unless competive_price["status"].to_s == "Success"
          next
        end
        asin_str = competive_price["ASIN"].to_s
        asin = Vendorasin.find_by(asin: asin_str)

        product = competive_price["Product"]
        competitive_pricing = product["CompetitivePricing"]
        competitive_prices = competitive_pricing["CompetitivePrices"]

        if competitive_prices.nil?
          missing_asin_list << asin_str
          next
        end
        competitive_price = competitive_prices["CompetitivePrice"]

        if competitive_price.kind_of?(Array)
          competitive_price.each do |item|
            if item["condition"].to_s == "New"
              price = item["Price"]
              asin.buyboxprice = price["LandedPrice"]["Amount"].to_f
              asin.save
            end
          end
        else
          if competitive_price["condition"].to_s == "New"
            price = competitive_price["Price"]
            asin.buyboxprice = price["LandedPrice"]["Amount"].to_f
            asin.save
          end
        end
      end
      start += 20
    end
    if missing_asin_list.size > 0
      missing_asin_list.each_slice (20) do |asin_list|
        lowest_offers = []
        result = client.get_lowest_offer_listings_for_asin(ENV['MARKETPLACE_ID'], asin_list, {:item_condition => "New"}).parse
        lowest_offers = [result].flatten(1)

        lowest_offers.each do |lowest_offer|
          asin_str = lowest_offer["ASIN"].to_s
          asin = Vendorasin.find_by(asin: asin_str)
          product = lowest_offer["Product"]
          lowest_offer_listings = product["LowestOfferListings"]
          next if lowest_offer_listings.nil?
          offers = [lowest_offer_listings["LowestOfferListing"]].flatten(1)
          bbp = 999999.99
          offers.each do |offer|
            list_price = offer["Price"]
            next if list_price.nil?
            list_price = list_price["LandedPrice"]["Amount"].to_f
            bbp = list_price if bbp > list_price
            asin.update(buyboxprice: bbp) if bbp < 999999.99
          end
        end
      end
    end
  end

  def refresh_fee_by_asin(ids)
    count = ids.length
    client = MWS.products(marketplace: ENV['MARKETPLACE_ID'],
      merchant_id: ENV['MERCHANT_ID'],
      aws_access_key_id: ENV['AWS_ACCESS_KEY_ID'],
      auth_token: ENV['MWSAuthToken'],
      aws_secret_access_key: ENV['AWS_SECRET_ACCESS_KEY'])
    start = 0
    i = 0
    while start < count
      asins = Vendorasin.where(id: ids).distinct(:asin).offset(start).limit(20)
      fee_params = []
      asins.each do |asin|
        fee_param = {
          marketplace_id: ENV['MARKETPLACE_ID'],
          id_type: 'ASIN',
          id_value: asin.asin,
          identifier: "request#{i}",
          is_amazon_fulfilled: true,
          price_to_estimate_fees: {
            listing_price: {
              currency_code: 'USD',
              amount: asin.buyboxprice.to_f
            },
            shipping: {
              currency_code: 'USD',
              amount: 0
            },
            points: {
              points_number: 0
            }
          }
        }
        fee_params << fee_param
        i += 1
      end
      result = client.get_my_fees_estimate(fee_params).parse
      if result['FeesEstimateResultList']['FeesEstimateResult']
        fees_estimates = [result['FeesEstimateResultList']['FeesEstimateResult']].flatten
        fees_estimates.each do |fee_estimate|
          if fee_estimate['Status'] == 'Success'
            total_fee = fee_estimate['FeesEstimate']['TotalFeesEstimate']['Amount']
            if fee_estimate['FeesEstimateIdentifier']['IdValue']
              vendor_asin = Vendorasin.find_by(asin: fee_estimate['FeesEstimateIdentifier']['IdValue'].to_s)
              fee_details = [fee_estimate["FeesEstimate"]["FeeDetailList"]["FeeDetail"]].flatten
              fee_details.each do |fee_detail|
                if fee_detail["FeeType"] == "ReferralFee"
                  commissionpct ||= (fee_detail["FeeAmount"]["Amount"].to_f / vendor_asin.buyboxprice.to_f) * 100
                  commissiionfee ||= fee_detail["FeeAmount"]["Amount"]
                  vendor_asin.update(commissionpct: commissionpct, commissiionfee: commissiionfee)
                elsif fee_detail["FeeType"] == "VariableClosingFee"
                  variableclosingfee ||= fee_detail["FeeAmount"]["Amount"]
                  vendor_asin.update(variableclosingfee: variableclosingfee)
                elsif fee_detail["FeeType"] == "FBAFees"
                  fba_fee ||= fee_detail["FeeAmount"]["Amount"]
                  vendor_asin.update(fbafee: fba_fee)
                end
              end
            end
          end
        end
      end

      start += 20
    end
  end

end
