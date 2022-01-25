class AddCreditAmountToPendingPoIndices < ActiveRecord::Migration[5.0]
  def change
    add_column :pending_po_indices, :po_credit_amount, :decimal
  end
end
