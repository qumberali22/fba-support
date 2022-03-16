class AddQbOathToQuickbook < ActiveRecord::Migration[5.0]
  def change
    add_column :quickbooks, :client_secret, :text
    add_column :quickbooks, :client_id, :text
    add_column :quickbooks, :redirect_url, :text
    add_reference :quickbooks, :user, foreign_key: true
  end
end
