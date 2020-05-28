class AddCOlumnAdditionalCostToPendingPoAndPendingPoIndex < ActiveRecord::Migration[5.0]
  def change
    add_column :pos, :additional_cost, :float, default: 0.0
    add_column :pending_pos, :additional_cost, :float, default: 0.0
  end
end
