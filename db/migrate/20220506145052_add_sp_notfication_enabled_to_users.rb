class AddSpNotficationEnabledToUsers < ActiveRecord::Migration[5.0]
  def change
    add_column :users, :sp_notfication_enabled, :boolean, default: false
    add_column :users, :sp_subscription_id, :string
        
  end
end
