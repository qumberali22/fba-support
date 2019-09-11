class AddFinancialAccessFlagsToUser < ActiveRecord::Migration[5.0]
  def change
    add_column :users, :financial_data_access, :boolean, default: true
    add_column :users, :competitive_pricing_access, :boolean, default: true
    add_column :users, :matching_product_access, :boolean, default: true
    add_column :users, :lowest_offer_listing_access, :boolean, default: true
  end
end
