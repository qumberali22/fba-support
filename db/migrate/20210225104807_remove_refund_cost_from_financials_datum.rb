class RemoveRefundCostFromFinancialsDatum < ActiveRecord::Migration[5.0]
  def change
    remove_column :financials_data, :refund_cost
  end
end
