class CreateOwnInformations < ActiveRecord::Migration[5.0]
  def change
    create_table :own_informations do |t|
      t.integer :total_standard_storage
      t.integer :total_oversize_storage
      t.integer :total_clothing_storage
      t.integer :total_footwear_storage
      t.integer :used_standard_storage
      t.integer :used_oversize_storage
      t.integer :used_clothing_storage
      t.integer :used_footwear_storage
      
      t.references :user
      
      t.timestamps
    end
  end
end
