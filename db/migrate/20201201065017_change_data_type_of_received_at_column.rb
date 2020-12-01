class ChangeDataTypeOfReceivedAtColumn < ActiveRecord::Migration[5.0]
  def up
    change_column :pending_po_indices, :received_at, :datetime
  end

  def down
    change_column :pending_po_indices, :received_at, :date
  end
end
