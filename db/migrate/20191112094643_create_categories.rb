class CreateCategories < ActiveRecord::Migration[5.0]
  def change
    create_table :categories do |t|
      t.string  :asin
      t.string  :browse_node_name
      t.string  :browse_path_by_name
      t.boolean :has_children
      t.string  :browse_node_id
      t.string  :browse_path_by_id
      t.string  :marketplace_id

      t.timestamps
    end
  end
end
