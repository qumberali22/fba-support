class AddPaymentColumnsToDistroHistories < ActiveRecord::Migration[5.0]
  def up
    add_column :distro_histories, :charge_by_qb, :float
    add_column :distro_histories, :credit_before, :float
  end

  def down
    remove_column :distro_histories, :charge_by_qb
    remove_column :distro_histories, :credit_before
  end
end
