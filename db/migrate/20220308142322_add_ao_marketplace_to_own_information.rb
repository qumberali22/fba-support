class AddAoMarketplaceToOwnInformation < ActiveRecord::Migration[5.0]
  def change
    add_column :own_informations, :ao_marketplace, :string
  end
end
