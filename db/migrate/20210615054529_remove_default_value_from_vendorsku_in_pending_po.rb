class RemoveDefaultValueFromVendorskuInPendingPo < ActiveRecord::Migration[5.0]
  def up
    change_column_default( :pending_pos, :vendorsku, nil )
  end

  def down
    change_column_default( :pending_pos, :vendorsku, "" )
  end
end
