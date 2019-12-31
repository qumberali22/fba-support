class AddValidSubscriptionToUser < ActiveRecord::Migration[5.0]
  def change
    add_column :users, :valid_subscription, :boolean, default: true
  end
end
