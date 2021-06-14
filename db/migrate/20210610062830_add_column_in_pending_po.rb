class AddColumnInPendingPo < ActiveRecord::Migration[5.0]
  def up
    add_column :pending_pos, :vendorsku, :string, default: ""
  end

  def down
    remove_column :pending_pos, :vendorsku
  end
end
