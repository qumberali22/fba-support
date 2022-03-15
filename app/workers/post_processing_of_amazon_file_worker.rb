class PostProcessingOfAmazonFileWorker
  include Sidekiq::Worker
  include Sidekiq::Status::Worker

  sidekiq_options retry: false, backtrace: true, queue: :critical

  def perform(file_id)
    file = FileUpload.find_by(id: file_id)
    s3 = Aws::S3::Client.new(region: 'us-west-1')
    response = s3.get_object(bucket: ENV['AWS_BUCKET_FOR_CATALOG_OUTPUT_FILE'], key: file['file_url'].split('/')[1])
    data_array = JSON.parse(response.body.read)
    data_array = data_array.reject { |entry| entry['status'].include?('error') }
    vendorasin_bulk_import(data_array)
    vendor_item_bulk_import(data_array)
  end

  def vendorasin_bulk_import(data_array)
    columns = %i[asin brand_id name salesrank packagequantity buyboxprice referenceoffer referenceoffertype
                 commissionpct commissiionfee totaloffers fbafee fbaoffers product_type_id variableclosingfee
                 fbmoffers lowestfbaoffer lowestfbmoffer isbuyboxfba ean upc isbn amazon_selling small_image
                 height width length weight packageweight packageheight packagelength packagewidth
                 outer_category reference_offer reference_offer_type prep_instructions size_tier marketplace_id]
    data_arr = process_records_for_vendorasins(data_array)
    data_arr.each_slice(500).each do |data_arr_slice|
      Vendorasin.import(
        columns,
        data_arr_slice,
        on_duplicate_key_update:
        %i[brand_id name salesrank packagequantity buyboxprice referenceoffer referenceoffertype
           commissionpct commissiionfee totaloffers fbafee fbaoffers product_type_id variableclosingfee
           fbmoffers lowestfbaoffer lowestfbmoffer isbuyboxfba ean upc amazon_selling
           height width length weight packageweight packageheight packagelength packagewidth
           small_image outer_category reference_offer reference_offer_type isbn prep_instructions size_tier]
      )
    end
  end

  def vendor_item_bulk_import(data_array)
    columns = %i[vendorasin_id marketplace_id asin catalog_cost vendortitle case_quantity vendorsku
                 vendor_id item_description inbound_fee]

    Vendoritem.import(
      columns,
      process_records_for_vendor_items(data_array),
      on_duplicate_key_update: %i[asin catalog_cost vendortitle
                                  upc vendorsku
                                  item_description inbound_fee]
    )
  end

  def process_records_for_vendor_items(data_array)
    import_array = []
    data_array.each do |record|
      import_array << {
        vendorasin_id: Vendorasin.find_by(asin: record['asin']),
        asin: record['asin'],
        catalog_cost: record['catalog_cost'].presence,
        vendortitle: record['vendortitle'].presence,
        case_quantity: record['case_quantity'].presence,
        vendorsku: record['sku'].presence,
        vendor_id: record['vendor_id'].presence,
        item_description: record['item_description'].presence,
        inbound_fee: record['inbound_fee'].presence,
        marketplace_id: 'ATVPDKIKX0DER'
      }
    end
    import_array
  end

  def process_records_for_vendorasins(data_array)
    import_array = []
    records = data_array.reject { |entry| entry['status'].include?('error') }
    records.each do |record|
      import_array <<
        {
          asin: record['asin'].presence,
          brand_id: Brand.find_or_create_by(name: record['brand']).id,
          product_type_id: ProductType.find_or_create_by(name: record['product_type']).id,
          name: record['name'].presence,
          salesrank: record['salesrank'].presence,
          packagequantity: record['packagequantity'].presence,
          buyboxprice: record['buyboxprice'].presence,
          fbafee: record['fba_fee'].presence,
          referenceoffer: record['referenceoffer'].presence,
          referenceoffertype: record['referenceoffertype'].presence,
          height: record['height'].presence,
          width: record['width'].presence,
          length: record['length'].presence,
          weight: record['weight'].presence,
          packageweight: record['packageweight'].presence,
          packageheight: record['packageheight'].presence,
          packagelength: record['packagelength'].presence,
          packagewidth: record['packagewidth'].presence,
          commissionpct: record['commissionpct'].presence,
          commissiionfee: record['commissiionfee'].presence,
          totaloffers: record['totaloffers'].presence,
          fbmoffers: record['fbmoffers'].presence,
          variableclosingfee: record['variableclosingfee'].presence,
          lowestfbaoffer: record['lowestfbaoffer'].presence,
          lowestfbmoffer: record['lowestfbmoffer'].presence,
          isbuyboxfba: record['isbuyboxfba'].presence,
          ean: record['ean'].presence,
          upc: record['upc'].presence,
          amazon_selling: record['amazon_selling'].presence,
          fbaoffers: record['fbaoffers'].presence,
          small_image: record['small_image'].presence,
          outer_category: record['outer_category'].presence,
          reference_offer: record['reference_offer'].presence,
          reference_offer_type: record['reference_offer_type'].presence,
          isbn: record['isbn'].presence,
          prep_instructions: record['prep_instructions'].presence,
          size_tier: record['size_tier'].presence,
          marketplace_id: 'ATVPDKIKX0DER'
        }
    end
    import_array
  end
end
