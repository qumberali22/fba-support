class CreateStores < ActiveRecord::Migration[5.0]
  def change
    create_table :stores do |t|
      t.string :name
      t.belongs_to :user
      t.text :refresh_token
      t.timestamps
    end
  end
end
