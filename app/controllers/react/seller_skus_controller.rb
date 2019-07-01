class React::SellerSkusController < ApplicationController
  layout "hello_world"

  def index
    @hello_world_props = { name: "Stranger", works: "Strange World" }
    inventories = current_user.seller_skus.joins(:vendorasin).limit(15)
    @inventory_props = {inventories: inventories.as_json}
  end
end
