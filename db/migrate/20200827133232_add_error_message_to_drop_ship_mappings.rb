class AddErrorMessageToDropShipMappings < ActiveRecord::Migration[5.0]
  def up
    add_column :drop_ship_mappings, :error_message, :text
  end

  def down
    remove_column :drop_ship_mappings, :error_message
  end
end
