class AddColumnAndUniqIndexToInventoryHistories < ActiveRecord::Migration[5.0]
  def change
    add_column :inventory_histories, :report_date, :date
    add_index :inventory_histories, [:report_date, :seller_sku_id], unique: true
  end
end
