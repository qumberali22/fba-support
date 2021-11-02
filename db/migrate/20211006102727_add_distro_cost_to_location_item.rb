class AddDistroCostToLocationItem < ActiveRecord::Migration[5.0]
  def change
    add_column :location_items, :distro_cost, :float
  end
end
