class AddColumnMarkedAsHideInPendingPoIndex < ActiveRecord::Migration[5.0]
  def up
    add_column :pending_po_indices, :marked_as_hide, :boolean, default: false
  end

  def down
    remove_column :pending_po_indices, :marked_as_hide
  end
end
