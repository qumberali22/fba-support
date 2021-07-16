namespace :location_items_information_in_warehouse do
  desc "Let user know about the items in the warehouse"
  task daily: :environment do
    warehouses = User.joins(company: :addresses).where(addresses: {owner_address: true})
    locations = Location.where(warehouse_id: warehouses.ids).joins(location_items: :storeditem)
    users = User.where(id: locations.pluck(:user_id))
    users.each do |user|
      user_locations = locations.select{|location| location.user_id == user.id}
      location_items_records =  []
      user_locations.each do |location|
        location.location_items.each do |location_item|
          warehouse = warehouses.find{|warehouse| warehouse.id == location.warehouse_id}.owner_warehouses
          location_items_records << {
            warehouse_title: warehouse[:name],
            warehouse_address: "#{warehouse[:address_line1]}, #{warehouse[:address_line2]}, #{warehouse[:state_or_province_code]} #{warehouse[:postal_code]}, #{warehouse[:country_code]}",
            location_name: "#{location.pallet} #{location.row}",
            asin: location_item&.storeditem&.vendorasin&.asin,
            sku: location_item&.storeditem&.seller_sku&.sku,
            sellable_quantity: location_item.sellable_quantity,
            unsellable_quantity: location_item.unsellable_quantity
          }
        end
      end
      if location_items_records.any?
        quantities_in_warehouse_csv = CSV.generate do |csv|
          csv << ["Warehouse Title", "Warehouse Address", "Location", "Asin", "Sku", "Sellable Quantity", "Unsellable Quantity"]
          location_items_records.each do |location_item_record|
            csv << [location_item_record[:warehouse_title], location_item_record[:warehouse_address],
                    location_item_record[:location_name], location_item_record[:asin],
                    location_item_record[:sku], location_item_record[:sellable_quantity],
                    location_item_record[:unsellable_quantity]]
          end
        end
        UserMailer.location_items_in_warehouse(user, location_items_records, quantities_in_warehouse_csv).deliver_now
      end
    end

  end
end
