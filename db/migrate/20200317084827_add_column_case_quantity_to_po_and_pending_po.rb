class AddColumnCaseQuantityToPoAndPendingPo < ActiveRecord::Migration[5.0]
  def change
    add_column :pos, :case_quantity, :integer, default: 1
    add_column :pending_pos, :case_quantity, :integer, default: 1
  end
end
