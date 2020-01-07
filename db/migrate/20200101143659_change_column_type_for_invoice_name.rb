class ChangeColumnTypeForInvoiceName < ActiveRecord::Migration[5.0]
  def up
    change_column :invoice_references, :invoice_name, :string
  end

  def down
    change_column :invoice_references, :invoice_name, :float
  end
end
