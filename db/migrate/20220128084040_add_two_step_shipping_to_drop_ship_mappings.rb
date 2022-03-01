class AddTwoStepShippingToDropShipMappings < ActiveRecord::Migration[5.0]
  def change
    add_column :drop_ship_mappings, :is_two_step_shipping, :boolean, default: false
  end
end
