class React::SellerSkusController < ApplicationController
  layout "hello_world"

  def index
    inventories = current_user.seller_skus.limit(20)
    @seller_sku_props = {inventories: inventories.as_json}
  end
end
