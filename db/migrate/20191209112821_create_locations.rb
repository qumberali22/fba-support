class CreateLocations < ActiveRecord::Migration[5.0]
  def change
    create_table :locations do |t|
      t.string :pallet
      t.string :row
      t.belongs_to :user, index: true
      t.timestamps
    end
  end
end
