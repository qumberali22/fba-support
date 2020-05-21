class AddRemovedQuantityToWordOrder < ActiveRecord::Migration[5.0]
  def up
    add_column :outbound_shipments, :removed_quantity, :integer, default: 0
  end

  def down
    remove_column :outbound_shipments, :removed_quantity
  end
end
