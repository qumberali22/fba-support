class ChangePlanIdInQbSubscription < ActiveRecord::Migration[5.0]
  def up
    rename_column :qb_subscriptions, :plan_id, :qb_plan_id
  end

  def down
    rename_column :qb_subscriptions, :qb_plan_id, :plan_id
  end
end
