class AddColumnsInPendingPos < ActiveRecord::Migration[5.0]
  def up
    add_column :pending_pos, :fbafee, :float
    add_column :pending_pos, :prep_fee, :float
    add_column :pending_pos, :commissiionfee, :float
    add_column :pending_pos, :storage_fee, :float
  end

  def down
    remove_column :pending_pos, :fbafee
    remove_column :pending_pos, :prep_fee
    remove_column :pending_pos, :commissiionfee
    remove_column :pending_pos, :storage_fee
  end
end
