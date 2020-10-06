class AddCreditColumnsToPendingPos < ActiveRecord::Migration[5.0]
  def change
    add_column :pending_pos, :credit_charge, :float, default: 0
    add_column :pending_pos, :corrective_action, :text
    add_column :pending_pos, :vendor_credit, :float, default: 0
    add_column :pending_pos, :amazon_credit, :float, default: 0
    add_column :pending_pos, :notes, :text
  end
end
