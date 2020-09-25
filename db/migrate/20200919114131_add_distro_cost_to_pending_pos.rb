class AddDistroCostToPendingPos < ActiveRecord::Migration[5.0]
  def up
    add_column :pending_pos, :distro_cost, :float
  end

  def down
    remove_column :pending_pos, :distro_cost
  end
end
