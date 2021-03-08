class AddQbChargeIdToQbSubscription < ActiveRecord::Migration[5.0]
  def up
    add_column :qb_subscriptions, :qb_charge_id, :string
  end

  def down
    remove_column :qb_subscriptions, :qb_charge_id
  end
end
