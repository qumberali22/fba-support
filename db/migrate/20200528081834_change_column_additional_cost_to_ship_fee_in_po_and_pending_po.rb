class ChangeColumnAdditionalCostToShipFeeInPoAndPendingPo < ActiveRecord::Migration[5.0]
  def up
    rename_column :pos, :additional_cost, :ship_fee
    rename_column :pending_pos, :additional_cost, :ship_fee
  end

  def down
    rename_column :pos, :ship_fee, :additional_cost
    rename_column :pending_pos, :ship_fee, :additional_cost
  end
end
