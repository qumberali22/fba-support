class AddChargeStatusToQbSubscriptions < ActiveRecord::Migration[5.0]
  def up
    add_column :qb_subscriptions, :charge_status, :string
  end

  def down
    remove_column :qb_subscriptions, :charge_status
  end
end
