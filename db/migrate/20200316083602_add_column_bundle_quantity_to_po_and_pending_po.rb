class AddColumnBundleQuantityToPoAndPendingPo < ActiveRecord::Migration[5.0]
  def change
    add_column :pos, :bundle_quantity, :integer
    add_column :pending_pos, :bundle_quantity, :integer
  end
end
