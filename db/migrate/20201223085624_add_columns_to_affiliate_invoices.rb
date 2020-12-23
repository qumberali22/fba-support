class AddColumnsToAffiliateInvoices < ActiveRecord::Migration[5.0]
  def up
    add_column :affiliate_invoices, :sales_by_fbm, :float
    add_column :affiliate_invoices, :sales_by_fba, :float
    add_column :affiliate_invoices, :cost_by_fbm, :float
    add_column :affiliate_invoices, :cost_by_fba, :float
    add_column :affiliate_invoices, :profit_with_cost_by_fbm, :float
    add_column :affiliate_invoices, :profit_with_cost_by_fba, :float
    add_column :affiliate_invoices, :tirty_percent_profit_with_cost_by_fbm, :float
    add_column :affiliate_invoices, :tirty_percent_profit_with_cost_by_fma, :float
  end

  def down
    remove_column :affiliate_invoices, :sales_by_fbm
    remove_column :affiliate_invoices, :sales_by_fba
    remove_column :affiliate_invoices, :cost_by_fbm
    remove_column :affiliate_invoices, :cost_by_fba
    remove_column :affiliate_invoices, :profit_with_cost_by_fbm
    remove_column :affiliate_invoices, :profit_with_cost_by_fba
    remove_column :affiliate_invoices, :tirty_percent_profit_with_cost_by_fbm
    remove_column :affiliate_invoices, :tirty_percent_profit_with_cost_by_fma
  end
end
