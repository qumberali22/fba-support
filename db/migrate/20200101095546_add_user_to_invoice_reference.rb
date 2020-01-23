class AddUserToInvoiceReference < ActiveRecord::Migration[5.0]
  def change
    add_column :invoice_references, :user_id, :integer
    add_index :invoice_references, :user_id
  end
end
