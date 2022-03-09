class AddMarketplceIdToTables < ActiveRecord::Migration[5.0]
  def change
    [Vendorasin, Vendoritem, SellerSku, FbaFulfillmentRemovalOrderDetail, FbaRemovalShipment, InventoryHistory].each do |model|
      puts "#{model.table_name}: #{column_exists? model.table_name, :marketplace_id}"
      unless column_exists? model.table_name, :marketplace_id
        add_column model.table_name, :marketplace_id, :string
      end
    end
  end
end
