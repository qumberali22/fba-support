class CreateQuickbooks < ActiveRecord::Migration[5.0]
  def change
    create_table :quickbooks do |t|
      t.text    :access_token
      t.datetime :expires_at
      t.text    :refresh_token
      t.datetime :x_refresh_token_expires_at
      t.integer :realm_id, limit: 8

      t.timestamps
    end
  end
end
