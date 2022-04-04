class CreateAmzMarketplaces < ActiveRecord::Migration[5.0]
  def change
    create_table :amz_marketplaces do |t|
      t.string :marketplace_id
      t.belongs_to :store
      t.timestamps
    end
  end
end
