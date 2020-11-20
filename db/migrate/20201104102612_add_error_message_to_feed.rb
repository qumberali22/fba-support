class AddErrorMessageToFeed < ActiveRecord::Migration[5.0]
  def up
    add_column :feeds, :error_message, :string, default: ''
  end

  def down
    remove_column :feeds, :error_message
  end
end
