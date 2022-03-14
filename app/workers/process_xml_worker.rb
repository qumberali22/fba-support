require 'net/http'
require 'net/ftp'
require 'uri'
require 'filesize'
require 'saxerator'
require 'aws-sdk'

class ProcessXmlWorker
  include Sidekiq::Worker
  include Sidekiq::Status::Worker

  sidekiq_options :retry => false, :backtrace => true, :queue => :default

  def perform(xml_str)

    puts "Processing xml data in ProcessXmlWorker"

    # if Rails.env.production?
    #   S3_BUCKET.put_object({
    #     acl: 'public-read',
    #     body: xml_str,
    #     key: "uploads/local/insert_xml.txt"
    #   })
    # end
    begin
      parser = Saxerator.parser(xml_str)
      vendor_id = 0;
      asd = "Start"
      parser.for_tag("VendorId").each do |items|
        vendor_id = items.to_i
      end

      # Much faster way to find the VendorId
      # output = `"grep #{xml_str} " | awk -F">" '{print $2}' | awk -F"<" '{print $1}'`
      # output = system "grep #{xml_str} 'VendorId' | awk -F\">\" '{print $2}' | awk -F\"<\" '{print $1}'"
      # output = output.to_i
      # vendor_id = output.to_id
      # asd = asd + vendor_id.to_s

      puts "Found vendor id #{vendor_id} from xml file"


      if vendor_id > 0

        puts "Finding required vendor"
        vendor = Vendor.find(vendor_id)

        if !vendor.blank?
          user = vendor.user

          parser.for_tag("OutputRowInProcess").each do |item|
            asintext = item['ASIN'].to_s
            if asintext.empty?
              next
            end

            brandtext = item['Brand'].to_s
            mpn = item['MPN'].to_s
            ean = item['EAN'].to_s
            itemname = item['ItemName'].to_s
            rank = item['SalesRank'].to_s
            rankcategorytext = item['SalesRankCategory'].to_s
            packageqty = item['PackageQuantity'].to_s
            bbp = item['BuyBoxPrice'].to_s

            # puts bbp


            amazonoffers = item['AmazonOffers'].to_s
            productgroup_text = item['ProductGroup'].to_s
            producttype_text = item['ProductTypeName'].to_s
            itemweight = item['ItemWeight'].to_s
            itemheight = item['ItemHeight'].to_s
            itemwidth = item['ItemWidth'].to_s
            itemlength = item['ItemLength'].to_s
            packageweight = item['PackageWeight'].to_s
            packagelength = item['PackageLength'].to_s
            packagewidth = item['PackageWidth'].to_s
            packageheight = item['PackageHeight'].to_s
            notes = item['Notes'].to_s
            fbafee = item['FBAFee'].to_s
            storagefee = item['StorageFee'].to_s
            variableclosingfee = item['VariableClosingFee'].to_s
            commissionfee = item['CommissionFee'].to_s
            commissionpct = item['CommissionPct'].to_s
            totalfbafee = item['TotalFBAFee'].to_s
            numtotaloffers = item['NumTotalOffers'].to_s
            numfbaoffer = item['NumFBAOffers'].to_s
            numfbmoffer = item['NumMFNOffers'].to_s
            lowestfbaoffer = item['LowestFBAOffer'].to_s
            lowestfbmoffer = item['LowestMFNOffer'].to_s
            purchaseprice = item['PurchasePrice'].to_s
            invalidid = item['InvalidId'].to_s
            estsalespermonth = item['EstSalesPerMonth'].to_s
            isbuyboxfba = item['IsBuyboxFBA'].to_s
            reviewrating = item['ReviewRating'].to_s
            reviews = item['NumReviews'].to_s
            small_image = item['SmallImage'].to_s
            large_image = small_image.gsub('._SL75', '')

            upc = item['UPC'].to_s
            vendorsku =item['VendorSKU'].to_s

            rankcategory = RakedCategory.where(:name => rankcategorytext).first_or_create
            brand = Brand.where(:name => brandtext).first_or_create
            productgroup = ProductGroup.where(:name => productgroup_text).first_or_create
            producttype = ProductType.where(:name => producttype_text).first_or_create

            reference_offer = item['ReferenceOffer'].to_s
            reference_offer_type = item['ReferenceOfferType'].to_s
            availability_amazon = item['AvailabilityAmazon'].to_s
            sales_rank_30_drop_pct = item['SalesRank30DaysDropPct'].to_s
            sales_rank_90_drop_pct = item['SalesRank90DaysDropPct'].to_s
            amazon_current = item['AmazonCurrent'].to_s
            amazon_30_avg = item['Amazon30DayAvg'].to_s
            amazon_60_avg = item['Amazon60DayAvg'].to_s
            amazon_180_avg = item['Amazon180DayAvg'].to_s
            new_current = item['NewCurrent'].to_s
            new_30_avg = item['New30DayAvg'].to_s
            new_60_avg = item['New60DayAvg'].to_s
            new_180_avg = item['New180DayAvg'].to_s
            bbp_30_drop_pct = item['BuyBox30DayDropPct'].to_s
            bbp_90_drop_pct = item['BuyBox90DayDropPct'].to_s

            asin = Vendorasin.where(asin: asintext, marketplace_id: 'ATVPDKIKX0DER').first_or_create

            asin.reference_offer = reference_offer.to_f
            asin.reference_offer_type = reference_offer_type
            asin.availability_amazon = availability_amazon
            asin.sales_rank_30_drop_pct = sales_rank_30_drop_pct.to_f
            asin.sales_rank_90_drop_pct = sales_rank_90_drop_pct.to_f
            asin.amazon_current = amazon_current.to_f
            asin.amazon_30_avg = amazon_30_avg.to_f
            asin.amazon_60_avg = amazon_60_avg.to_f
            asin.amazon_180_avg = amazon_180_avg.to_f
            asin.new_current = new_current.to_f
            asin.new_30_avg = new_30_avg.to_f
            asin.new_60_avg = new_60_avg.to_f
            asin.new_180_avg = new_180_avg.to_f
            asin.bbp_30_drop_pct = bbp_30_drop_pct.to_f
            asin.bbp_30_drop_pct = bbp_30_drop_pct.to_f

            asin.brand_id= brand.id
            asin.name= itemname                             # vendorasin name : NAME
            asin.salesrank= rank.to_i
            asin.packagequantity= packageqty
            asin.buyboxprice= bbp.to_f                      # vendorasin bbp : BBP
            asin.amazonoffer= amazonoffers.to_i
            asin.totalfbafee = totalfbafee.to_f
            asin.fbafee= fbafee.to_f                             # vendorasin fbafee : FBAfee
            asin.storagefee= storagefee.to_f
            asin.variableclosingfee= variableclosingfee.to_f
            asin.commissionpct= commissionpct.to_i               # vendorasin commissionpct : ComPCT
            asin.commissiionfee= commissionfee.to_f              # vendorasin commissionfee : ComFee
            asin.salespermonth= estsalespermonth.to_i
            asin.totaloffers= numtotaloffers.to_i                # vendorasin totaloffers : OFFER
            asin.fbaoffers= numfbaoffer.to_i                     # vendorasin fbaoffers : FBA
            asin.fbmoffers= numfbmoffer.to_i                     # vendorasin fbmoffers : FBM
            asin.lowestfbaoffer= lowestfbaoffer.to_i
            asin.lowestfbmoffer= lowestfbmoffer.to_i

            asin.product_type_id= producttype.id
            asin.ranked_category_id= rankcategory.id
            asin.product_groups_id= productgroup.id
            asin.weight= itemweight.to_f
            asin.length= itemlength.to_f
            asin.width= itemwidth.to_f
            asin.height= itemheight.to_f
            asin.packageweight = packageweight.to_f
            asin.packageheight = packageheight.to_f
            asin.packagewidth = packagewidth.to_f
            asin.packagelength = packagelength.to_f
            asin.notes= notes
            asin.review= reviewrating.to_i
            asin.numreview= reviews.to_i
            asin.small_image = small_image
            asin.large_image = large_image
            asin.ean = ean;
            asin.mpn = mpn;

            if isbuyboxfba == 'true'
              asin.isbuyboxfba = true
            else
              asin.isbuyboxfba = false
            end

            if invalidid == 'true'
              asin.invalidid = true
            else
              asin.invalidid = false
            end

            asin.save

            vendoritem = vendor.vendoritems.where(asin: asintext, marketplace_id: 'ATVPDKIKX0DER').first_or_create
            vendoritem.vendorasin_id = asin.id                      # vendoritem id : ID
            vendoritem.vendortitle = itemname
            vendoritem.upc = upc                                    # vendoritem upc : UPC
            vendoritem.cost = purchaseprice.to_f                                  # vendoritem cost : COST
            vendoritem.vendorsku = vendorsku                        # vendoritem vendorsku : VendorSKU
            vendoritem.packcount = packageqty.to_i > 0 ?  packageqty.to_i : 1

            sku = user.seller_skus.where(:vendorasin_id => asin.id).first
            if sku.nil?
              vendoritem.seller_sku_id = nil
            else
              puts "updated sellersku"
              puts sku.sku
              vendoritem.seller_sku_id = sku.id
            end
            vendoritem.save!
          end

          if vendor.supplier_prefix.blank?
            first_item = vendor.vendoritems.where("LENGTH(vendorsku) > 5").first
            unless first_item.nil?
              vendor.supplier_prefix = first_item.vendorsku[0...4]
              vendor.save
            end
          end
        else
          puts "Vendor not found in database"
        end
      end
    rescue Exception => e

      if Rails.env.production?
        S3_BUCKET.put_object({
          acl: 'public-read',
          body: 'Error Occur',
          key: "uploads/local/import_xml.txt"
        })
      end
      puts "Failed worker with exception #{e}"
    end
  end
end
