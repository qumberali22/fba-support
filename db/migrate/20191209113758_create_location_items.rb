class CreateLocationItems < ActiveRecord::Migration[5.0]
  def change
    create_table :location_items do |t|
      t.belongs_to :user, index: true
      t.belongs_to :location, index: true
      t.integer    :storeditem_id, index: true
      t.integer    :quantity
      t.timestamps
    end
  end
end
