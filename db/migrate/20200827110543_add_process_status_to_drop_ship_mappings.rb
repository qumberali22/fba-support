class AddProcessStatusToDropShipMappings < ActiveRecord::Migration[5.0]
  def up
    add_column :drop_ship_mappings, :process_status, :string
  end

  def down
    remove_column :drop_ship_mappings, :process_status
  end
end
