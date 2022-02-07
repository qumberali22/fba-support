class AddTwoStepShippingStatusToUsers < ActiveRecord::Migration[5.0]
  def change
    add_column :users, :two_step_shipping_status, :boolean
  end
end
