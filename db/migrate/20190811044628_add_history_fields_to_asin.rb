class AddHistoryFieldsToAsin < ActiveRecord::Migration[5.0]
  def change
    add_column :vendorasins, :sales_rank_30_drop_pct, :float, default: 0.0
    add_column :vendorasins, :sales_rank_90_drop_pct, :float, default: 0.0
    add_column :vendorasins, :amazon_current, :float, default: 0.0
    add_column :vendorasins, :amazon_30_avg, :float, default: 0.0
    add_column :vendorasins, :amazon_60_avg, :float, default: 0.0
    add_column :vendorasins, :amazon_180_avg, :float, default: 0.0
    add_column :vendorasins, :new_current, :float, default: 0.0
    add_column :vendorasins, :new_30_avg, :float, default: 0.0
    add_column :vendorasins, :new_60_avg, :float, default: 0.0
    add_column :vendorasins, :new_180_avg, :float, default: 0.0
    add_column :vendorasins, :bbp_30_drop_pct, :float, default: 0.0
    add_column :vendorasins, :bbp_90_drop_pct, :float, default: 0.0
    add_column :vendorasins, :reference_offer, :float, default: 0.0
    add_column :vendorasins, :reference_offer_type, :string, default: '', limit: 200
  end
end
