class AddColumnsToStore < ActiveRecord::Migration[5.0]
  def change
    add_column :stores, :seller_id, :text
    add_column :stores, :auth_token, :text
  end
end
