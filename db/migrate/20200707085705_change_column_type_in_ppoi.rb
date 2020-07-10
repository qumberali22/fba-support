class ChangeColumnTypeInPpoi < ActiveRecord::Migration[5.0]
  def up
    change_column :pending_po_indices, :labels_error_message, :text
  end

  def down
    change_column :pending_po_indices, :labels_error_message, :string
  end
end
