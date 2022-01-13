class AddMarketplceIdToTables < ActiveRecord::Migration[5.0]
  def change
    [Vendorasin, Vendoritem, SellerSku, FbaFulfillmentRemovalOrderDetail, FbaRemovalShipment, InventoryHistory].each do |model|
      add_column model.table_name, :marketplace_id, :string
    end
  end
end
