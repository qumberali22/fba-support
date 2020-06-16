class AddAdditionalCostToUser < ActiveRecord::Migration[5.0]
  def change
    add_column :users, :additional_cost, :float, default: 0.0
  end
end
