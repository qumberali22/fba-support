class AddFeesColumnInVendorasin < ActiveRecord::Migration[5.0]
  def up
    add_column :vendorasins, :last_refresh_date_for_dimensions, :datetime
    add_column :vendorasins, :storage_fee_from_jan_to_sep, :float
    add_column :vendorasins, :storage_fee_from_oct_to_dec, :float
    add_column :vendorasins, :size_tier, :string

  end

  def down
    remove_column :vendorasins, :last_refresh_date_for_dimensions
    remove_column :vendorasins, :storage_fee_from_jan_to_sep
    remove_column :vendorasins, :storage_fee_from_oct_to_dec
    remove_column :vendorasins, :size_tier
  end
end
