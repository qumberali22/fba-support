class CreateDropShipMappings < ActiveRecord::Migration[5.0]
  def change
    create_table :drop_ship_mappings do |t|
      t.string    :site_name
      t.string    :site_identifier
      t.string    :amazon_identifier
      t.datetime  :last_updated_at
      t.float     :old_price
      t.integer   :old_quantity
      t.float     :current_price
      t.integer   :current_quantity
      t.belongs_to :user
      t.timestamps
    end
  end
end
