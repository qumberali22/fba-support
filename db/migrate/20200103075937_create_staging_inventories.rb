class CreateStagingInventories < ActiveRecord::Migration[5.0]
  def change
    create_table :staging_inventories do |t|
      t.bigint  :stageable_id
      t.string  :stageable_type
      t.integer  :quantity, default: 0
      t.timestamps
    end
    add_index :staging_inventories, [:stageable_type, :stageable_id]
  end
end
