class AddFeedStatusColumnsToVendorasin < ActiveRecord::Migration[5.0]
  def up
    add_column :vendorasins, :dm_status, :string
    add_column :vendorasins, :dm_message, :text
  end

  def down
    remove_column :vendorasins, :dm_status
    remove_column :vendorasins, :dm_message
  end
end
