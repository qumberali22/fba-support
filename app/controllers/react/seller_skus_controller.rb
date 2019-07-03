class React::SellerSkusController < ApplicationController
  layout "hello_world"

  def index
    inventories = current_user.seller_skus.joins(:vendorasin).limit(15)
    @seller_sku_props = {inventories: inventories.as_json.to_s}
  end
end
