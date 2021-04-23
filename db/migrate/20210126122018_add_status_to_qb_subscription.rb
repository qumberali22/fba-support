class AddStatusToQbSubscription < ActiveRecord::Migration[5.0]
  def up
    add_column :qb_subscriptions, :status, :string
    add_column :qb_subscriptions, :start_date, :datetime
    add_column :qb_subscriptions, :end_date, :datetime
  end

  def down
    remove_column :qb_subscriptions, :status
    remove_column :qb_subscriptions, :start_date
    remove_column :qb_subscriptions, :end_date
  end
end
