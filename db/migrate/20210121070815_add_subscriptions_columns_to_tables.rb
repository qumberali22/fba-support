class AddSubscriptionsColumnsToTables < ActiveRecord::Migration[5.0]
  def up
    add_column :users, :trial_start_at, :datetime
    add_column :users, :trial_subscription_id, :integer
  end

  def down
    remove_column :users, :trial_start_at
    remove_column :users, :trial_subscription_id
  end
end
