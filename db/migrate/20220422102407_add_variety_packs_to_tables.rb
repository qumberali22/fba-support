class AddVarietyPacksToTables < ActiveRecord::Migration[5.0]
  def change
    add_column :seller_skus, :variety_pack, :boolean
    add_column :pos, :variety_pack, :boolean
    add_column :pending_pos, :variety_pack, :boolean
    add_column :seller_skus, :small_light, :boolean
    add_column :pos, :small_light, :boolean
    add_column :pending_pos, :small_light, :boolean
  end
end
