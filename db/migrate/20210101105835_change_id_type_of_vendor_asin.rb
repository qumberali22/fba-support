class ChangeIdTypeOfVendorAsin < ActiveRecord::Migration[5.0]
  def up
    change_column :vendorasins, :id, :bigint, auto_increment: true
    change_column :asin_with_costs, :vendorasin_id, :integer, limit: 8
    change_column :entries, :vendorasin_id, :integer, limit: 8
    change_column :seller_skus, :vendorasin_id, :integer, limit: 8
    change_column :vendoritems, :vendorasin_id, :integer, limit: 8
  end

  def down
    change_column :vendorasins, :id, :integer
    change_column :asin_with_costs, :vendorasin_id, :integer
    change_column :entries, :vendorasin_id, :integer
    change_column :seller_skus, :vendorasin_id, :integer
    change_column :vendoritems, :vendorasin_id, :integer
  end
end
