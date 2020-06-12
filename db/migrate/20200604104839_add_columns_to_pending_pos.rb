class AddColumnsToPendingPos < ActiveRecord::Migration[5.0]
  def up
    add_column :pending_pos, :quantity_on_invoice, :integer
    add_column :pending_pos, :reimbursed, :integer
  end

  def down
    remove_column :pending_pos, :quantity_on_invoice, :integer
    remove_column :pending_pos, :reimbursed, :integer
  end
end
