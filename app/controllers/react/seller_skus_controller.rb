class React::SellerSkusController < ApplicationController
  layout "hello_world"

  def index
    inventories = current_user.seller_skus.joins(:vendorasin).limit(100)
    @seller_sku_props = {inventories: {inventories: inventories.as_json, meme: "meme"}}
  end
end
