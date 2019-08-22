class ChangeTypeOfQuantityInFinancialEvents < ActiveRecord::Migration[5.0]
  def up
    change_column :financial_events, :quantity, :integer
  end

  def down
    change_column :financial_events, :quantity, :string
  end
end
