class AddRefundsColumnInAffiliates < ActiveRecord::Migration[5.0]
  def up
    add_column :affiliate_invoices, :refund_sales, :float
    add_column :affiliate_invoices, :refund_cost, :float
  end

  def down
    remove_column :affiliate_invoices, :refund_sales
    remove_column :affiliate_invoices, :refund_cost
  end
end
