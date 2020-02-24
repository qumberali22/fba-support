class CreateAffiliateInvoices < ActiveRecord::Migration[5.0]
  def change
    create_table :affiliate_invoices do |t|
      t.references :user, foreign_key: true
      t.float :sales
      t.float :profit_with_cost
      t.float :profit_without_cost
      t.float :cost
      t.float :tirty_percent_profit_with_cost
      t.string :month
      t.string :year

      t.timestamps
    end
  end
end
