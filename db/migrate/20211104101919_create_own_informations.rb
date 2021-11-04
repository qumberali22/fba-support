class CreateOwnInformations < ActiveRecord::Migration[5.0]
  def change
    create_table :own_informations do |t|
      t.integer :total_standard_storage, default: 0
      t.integer :total_oversize_storage, default: 0
      t.integer :total_clothing_storage, default: 0
      t.integer :total_footwear_storage, default: 0
      t.integer :used_standard_storage, default: 0
      t.integer :used_oversize_storage, default: 0
      t.integer :used_clothing_storage, default: 0
      t.integer :used_footwear_storage, default: 0
      
      t.references :user
      
      t.timestamps
    end
  end
end
