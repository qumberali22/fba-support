class AddLabelsErrorMessageToPpoi < ActiveRecord::Migration[5.0]
  def up
    add_column :pending_po_indices, :labels_error_message, :string
  end

  def down
    remove_column :pending_po_indices, :labels_error_message
  end
end
